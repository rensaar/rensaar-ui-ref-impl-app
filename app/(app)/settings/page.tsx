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
import { Sentence } from "@/components/sentence";
import { messages } from "@/lib/messages";

const text = messages.settings;
const title = messages.nav.settings;
// Names, not words: the same in every language.
const UI = "@rensaar/ui";
const TOKENS = "@rensaar/tokens";

export const metadata: Metadata = { title };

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
    <Page title={title}>
      <Tabs defaultValue="appearance">
        <TabList aria-label={title}>
          <Tab value="appearance">{text.appearance}</Tab>
          <Tab value="about">{text.about}</Tab>
        </TabList>
        <TabPanel value="appearance" className="pt-6">
          <Section title={text.theme} description={text.themeDetail}>
            <ThemeSwitch display="label" />
          </Section>
        </TabPanel>
        <TabPanel value="about" className="grid gap-8 pt-6">
          <Section title={messages.app.name} description={text.appDetail}>
            <Text>
              <Sentence
                message={text.builtFrom}
                values={{
                  ui: <code>{UI}</code>,
                  tokens: <code>{TOKENS}</code>,
                }}
              />
            </Text>
          </Section>
          <Section title={text.data} description={text.dataDetail}>
            <Text>{text.dataStore}</Text>
          </Section>
        </TabPanel>
      </Tabs>
    </Page>
  );
}
