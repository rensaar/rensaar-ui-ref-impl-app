import type { ReminderNotifier } from "@/application/invoicing/ports";

/** Stands in for an email service: logs instead of sending. */
export const consoleNotifier: ReminderNotifier = {
  async send(to, subject) {
    console.info(`[reminder] to ${to}: ${subject}`);
  },
};
