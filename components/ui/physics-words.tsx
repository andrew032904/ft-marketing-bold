"use client";

import * as React from "react";
import Matter from "matter-js";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

type Chip = { label: string; solid?: boolean };

interface PhysicsWordsProps {
  chips: Chip[];
  className?: string;
  /** gravity strength; 1 = normal */
  gravity?: number;
}

/**
 * Rigid-body physics playground (matter.js). Each chip is a real physical
 * body — chips drop in, collide, pile up, and can be grabbed and thrown with
 * the mouse or a finger. DOM nodes are synced to body transforms every frame
 * so the text stays crisp. Falls back to a static row when reduced motion is on.
 */
export function PhysicsWords({ chips, className, gravity = 1 }: PhysicsWordsProps) {
  const reduce = useReducedMotion();
  const sceneRef = React.useRef<HTMLDivElement>(null);
  const chipRefs = React.useRef<(HTMLDivElement | null)[]>([]);

  React.useEffect(() => {
    if (reduce) return;
    const scene = sceneRef.current;
    if (!scene) return;

    const { Engine, Runner, World, Bodies, Body, Mouse, MouseConstraint, Composite } =
      Matter;

    const width = scene.clientWidth;
    const height = scene.clientHeight;
    if (!width || !height) return;

    const engine = Engine.create();
    engine.gravity.y = gravity;
    const world = engine.world;

    // Boundaries (invisible static walls hugging the container).
    const t = 200;
    const walls = [
      Bodies.rectangle(width / 2, height + t / 2, width + t * 2, t, { isStatic: true }),
      Bodies.rectangle(-t / 2, height / 2, t, height * 3, { isStatic: true }),
      Bodies.rectangle(width + t / 2, height / 2, t, height * 3, { isStatic: true }),
    ];
    World.add(world, walls);

    // One body per chip, sized from the measured DOM node.
    const bodies: Matter.Body[] = [];
    chipRefs.current.forEach((el, i) => {
      if (!el) return;
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const x = 40 + Math.random() * Math.max(1, width - 80);
      const y = -100 - i * 80; // stagger drop-in from above
      const body = Bodies.rectangle(x, y, w, h, {
        chamfer: { radius: Math.min(h / 2, 24) },
        restitution: 0.45,
        friction: 0.35,
        frictionAir: 0.012,
      });
      Body.setAngle(body, (Math.random() - 0.5) * 0.5);
      bodies.push(body);
    });
    World.add(world, bodies);

    // Mouse drag / throw.
    const mouse = Mouse.create(scene);
    const mouseConstraint = MouseConstraint.create(engine, {
      mouse,
      constraint: { stiffness: 0.2, render: { visible: false } },
    });
    World.add(world, mouseConstraint);
    // let the page still scroll over the canvas
    mouse.element.removeEventListener("wheel", (mouse as any).mousewheel);

    const runner = Runner.create();
    Runner.run(runner, engine);

    // Sync DOM nodes to bodies every frame.
    let raf = 0;
    const update = () => {
      bodies.forEach((body, i) => {
        const el = chipRefs.current[i];
        if (!el) return;
        const { x, y } = body.position;
        el.style.transform = `translate(${x - el.offsetWidth / 2}px, ${
          y - el.offsetHeight / 2
        }px) rotate(${body.angle}rad)`;
      });
      raf = requestAnimationFrame(update);
    };
    raf = requestAnimationFrame(update);

    // Reset bodies on resize so they stay inside the new bounds.
    const onResize = () => {
      const nw = scene.clientWidth;
      walls[0] && Body.setPosition(walls[0], { x: nw / 2, y: scene.clientHeight + t / 2 });
      walls[2] && Body.setPosition(walls[2], { x: nw + t / 2, y: scene.clientHeight / 2 });
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      Runner.stop(runner);
      Composite.clear(world, false);
      Engine.clear(engine);
    };
  }, [chips, gravity, reduce]);

  return (
    <div
      ref={sceneRef}
      className={cn("relative h-full w-full overflow-hidden", className)}
    >
      {chips.map((chip, i) => (
        <div
          key={`${chip.label}-${i}`}
          ref={(el) => {
            chipRefs.current[i] = el;
          }}
          className={cn(
            "pointer-events-auto absolute left-0 top-0 cursor-grab select-none rounded-full border px-5 py-2.5 text-sm font-semibold tracking-tight shadow-sm active:cursor-grabbing sm:text-base",
            chip.solid
              ? "border-ink bg-ink text-accent-foreground"
              : "border-ink/15 bg-background text-ink",
            // when reduced motion, lay them out inline-ish instead of absolute stacking
            reduce && "!relative !transform-none m-1 inline-block"
          )}
          style={reduce ? undefined : { willChange: "transform" }}
        >
          {chip.label}
        </div>
      ))}
    </div>
  );
}
