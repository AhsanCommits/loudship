import { registerOTel } from "@vercel/otel";

export function register() {
  // Off unless you point it at a collector, so no request details leave the server by default.
  if (process.env.OTEL_EXPORTER_OTLP_ENDPOINT) registerOTel({ serviceName: "loudship" });
}
