import type { Metadata } from "next";
import {
  AppShellBody,
  Card,
  CardTitle,
  Heading,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Text,
} from "@rensaar/ui";
import { PageHeader } from "@/components/page-header";
import { ThemeSetting } from "@/components/theme-setting";

export const metadata: Metadata = { title: "Settings" };

// Static: no data, so it is prerendered at build time.
export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" />
      <AppShellBody className="max-w-tablet">
        <Tabs defaultValue="appearance">
          <TabList aria-label="Settings">
            <Tab value="appearance">Appearance</Tab>
            <Tab value="about">About</Tab>
          </TabList>
          <TabPanel value="appearance" className="pt-4">
            <ThemeSetting />
          </TabPanel>
          <TabPanel value="about" className="grid gap-3 pt-4">
            <Card>
              <CardTitle level={2}>Rensaar reference app</CardTitle>
              <Text as="p">
                Built only from <code>@rensaar/ui</code> and{" "}
                <code>@rensaar/tokens</code>, as every Rensaar web app should
                be. The figures are sample data.
              </Text>
            </Card>
            <Heading level={2} size={5}>
              Data
            </Heading>
            <Text as="p" tone="muted">
              Invoices live in memory on the server and reset when it restarts.
            </Text>
          </TabPanel>
        </Tabs>
      </AppShellBody>
    </>
  );
}
