import { bindings, defineConfig, defineWorker } from "cf/config";

const workerName = (mode: string | undefined) =>
  mode === "production" ? "tra-project" : "tra-development";

export default defineConfig(({ mode }) => ({
  accountId: process.env.CLOUDFLARE_ACCOUNT_ID,
  worker: defineWorker({
    name: workerName(mode),
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-11-11",
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      TRA_PHASE3_DATABASE_ENFORCEMENT_APPROVED: bindings.text(
        mode === "development" ? "true" : "false",
      ),
      TRA_LIVE_AUCTIONS_APPROVED: bindings.text("false"),
      TRA_PAYMENTS_APPROVED: bindings.text("false"),
      TRA_OUTBOUND_EMAIL_APPROVED: bindings.text("false"),
      TRA_PRIVATE_MEDIA_UPLOAD_APPROVED: bindings.text("false"),
    },
  }),
}));
