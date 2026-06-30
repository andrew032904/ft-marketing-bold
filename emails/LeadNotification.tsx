import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Row,
  Column,
  Section,
  Text,
} from "@react-email/components";
import * as React from "react";

export type LeadNotificationProps = {
  name: string;
  businessName: string;
  phone: string;
  email: string;
  businessType: string;
  services: string[];
  message?: string;
  submittedAt: string;
};

const colors = {
  background: "#0A0A0A",
  surface: "#111111",
  border: "#1E1E1E",
  accent: "#E8FF00",
  text: "#FFFFFF",
  muted: "#888888",
};

export function LeadNotification({
  name = "",
  businessName = "",
  phone = "",
  email = "",
  businessType = "",
  services = [],
  message = "",
  submittedAt = "",
}: Partial<LeadNotificationProps>) {
  const allServices = ["Website", "Ads", "AI Agent", "Not Sure Yet"];

  return (
    <Html>
      <Head />
      <Preview>
        New lead: {businessName} — {businessType}
      </Preview>
      <Body style={body}>
        <Container style={container}>
          {/* Header */}
          <Section style={header}>
            <Text style={brand}>⚡ F&amp;T MARKETING</Text>
            <Text style={kicker}>NEW LEAD NOTIFICATION</Text>
          </Section>

          <Section style={card}>
            {/* Detail rows */}
            <DetailRow label="Name" value={name} />
            <DetailRow label="Business" value={businessName} />
            <DetailRow label="Phone" value={phone} />
            <DetailRow label="Email" value={email} />
            <DetailRow label="Business Type" value={businessType} />

            <Hr style={hr} />

            {/* Services */}
            <Text style={label}>Services Requested</Text>
            <Row>
              <Column>
                {allServices.map((s) => {
                  const on = services.includes(s);
                  return (
                    <span
                      key={s}
                      style={on ? servicePillOn : servicePillOff}
                    >
                      {on ? "✓ " : ""}
                      {s}
                    </span>
                  );
                })}
              </Column>
            </Row>

            <Hr style={hr} />

            {/* Message */}
            <Text style={label}>Message</Text>
            <Text style={messageText}>
              {message && message.trim() ? message : "No message provided"}
            </Text>
          </Section>

          {/* Footer */}
          <Section style={footer}>
            <Text style={footerText}>Submitted: {submittedAt}</Text>
            <Text style={footerText}>
              Reply directly to this email to reach{" "}
              <a href={`mailto:${email}`} style={footerLink}>
                {email}
              </a>
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

// Sample data for `npm run email` preview / export tooling.
LeadNotification.PreviewProps = {
  name: "Jordan Smith",
  businessName: "Smith's BBQ",
  phone: "(479) 555-0123",
  email: "jordan@smithsbbq.com",
  businessType: "Restaurant",
  services: ["Website", "Ads"],
  message: "We need a new site and want to start running Google ads ASAP.",
  submittedAt: "June 24, 2026 at 8:45 PM",
} satisfies LeadNotificationProps;

export default LeadNotification;

function DetailRow({ label: l, value }: { label: string; value: string }) {
  return (
    <Row style={detailRow}>
      <Column style={detailLabelCol}>
        <Text style={detailLabel}>{l}</Text>
      </Column>
      <Column>
        <Text style={detailValue}>{value}</Text>
      </Column>
    </Row>
  );
}

// ---- styles ----------------------------------------------------------------

const body: React.CSSProperties = {
  backgroundColor: colors.background,
  color: colors.text,
  fontFamily:
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  margin: 0,
  padding: "24px 0",
};

const container: React.CSSProperties = {
  width: "100%",
  maxWidth: "560px",
  margin: "0 auto",
};

const header: React.CSSProperties = {
  padding: "8px 4px 20px",
};

const brand: React.CSSProperties = {
  color: colors.accent,
  fontSize: "20px",
  fontWeight: 700,
  letterSpacing: "-0.02em",
  margin: "0 0 4px",
};

const kicker: React.CSSProperties = {
  color: colors.muted,
  fontSize: "12px",
  fontWeight: 600,
  letterSpacing: "0.14em",
  margin: 0,
};

const card: React.CSSProperties = {
  backgroundColor: colors.surface,
  border: `1px solid ${colors.border}`,
  borderRadius: "16px",
  borderTop: `3px solid ${colors.accent}`,
  padding: "28px",
};

const detailRow: React.CSSProperties = {
  marginBottom: "10px",
};

const detailLabelCol: React.CSSProperties = {
  width: "140px",
  verticalAlign: "top",
};

const detailLabel: React.CSSProperties = {
  color: colors.muted,
  fontSize: "13px",
  fontWeight: 600,
  margin: 0,
};

const detailValue: React.CSSProperties = {
  color: colors.text,
  fontSize: "15px",
  fontWeight: 500,
  margin: 0,
};

const hr: React.CSSProperties = {
  borderColor: colors.border,
  margin: "20px 0",
};

const label: React.CSSProperties = {
  color: colors.muted,
  fontSize: "12px",
  fontWeight: 600,
  letterSpacing: "0.1em",
  textTransform: "uppercase",
  margin: "0 0 10px",
};

const servicePillOn: React.CSSProperties = {
  display: "inline-block",
  backgroundColor: colors.accent,
  color: colors.background,
  fontSize: "13px",
  fontWeight: 700,
  padding: "5px 12px",
  borderRadius: "999px",
  marginRight: "8px",
  marginBottom: "8px",
};

const servicePillOff: React.CSSProperties = {
  display: "inline-block",
  border: `1px solid ${colors.border}`,
  color: colors.muted,
  fontSize: "13px",
  fontWeight: 500,
  padding: "4px 11px",
  borderRadius: "999px",
  marginRight: "8px",
  marginBottom: "8px",
};

const messageText: React.CSSProperties = {
  color: colors.text,
  fontSize: "15px",
  lineHeight: "1.6",
  margin: 0,
};

const footer: React.CSSProperties = {
  padding: "20px 4px 4px",
};

const footerText: React.CSSProperties = {
  color: colors.muted,
  fontSize: "12px",
  margin: "0 0 4px",
};

const footerLink: React.CSSProperties = {
  color: colors.accent,
  textDecoration: "none",
};
