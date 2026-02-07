import packageJson from "../../package.json";

const currentYear = new Date().getFullYear();

export const APP_CONFIG = {
  name: "Journey and Path",
  version: packageJson.version,
  copyright: `© ${currentYear}, Journey and Path.`,
  meta: {
    title: "Journey and Path - Admin Panel",
    description:
      "Admin panel for Journey and Path Travel Agency.",
  },
};
