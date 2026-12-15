import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  Card,
  CardBody,
  Heading,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Text,
  ThemeSwitch,
} from "@rensaar/ui";
import { Page } from "@/components/page";

export const metadata: Metadata = { title: "Settings" };

/** One group of settings: what it is about beside its card. */
function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="grid gap-4 desktop:grid-cols-3 desktop:gap-8">
      <div className="grid content-start gap-1">
        <Heading level={2} size={4}>
          {title}
        </Heading>
        <Text variant="sm" tone="muted">
          {description}
        </Text>
      </div>
      <Card className="desktop:col-span-2">
        <CardBody>{children}</CardBody>
      </Card>
    </section>
  );
}

// Static: no data, so it is prerendered at build time.
export default function SettingsPage() {
  return (
    <Page title="Settings">
      <Tabs defaultValue="appearance">
        <TabList aria-label="Settings">
          <Tab value="appearance">Appearance</Tab>
          <Tab value="about">About</Tab>
        </TabList>
        <TabPanel value="appearance" className="pt-6">
          <Section
            title="Light or dark"
            description="System follows the device’s setting."
          >
            <ThemeSwitch display="label" />
          </Section>
        </TabPanel>
        <TabPanel value="about" className="grid gap-8 pt-6">
          <Section
            title="Rensaar reference app"
            description="What every Rensaar web app starts from."
          >
            <Text>
              Built only from <code>@rensaar/ui</code> and{" "}
              <code>@rensaar/tokens</code>, as every Rensaar web app should be.
            </Text>
          </Section>
          <Section title="Data" description="Every figure here is sample data.">
            <Text>
              Invoices live in memory on the server and reset when it restarts.
            </Text>
          </Section>
        </TabPanel>
      </Tabs>
    </Page>
  );
}
