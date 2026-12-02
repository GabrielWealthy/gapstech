/* Emits a JSON-LD structured-data block. Server-safe, no client hooks.
   The payload is authored data (never user input), so stringifying it into
   a script tag is safe; we still escape "<" to avoid closing the tag early. */
export default function JsonLd({ data }: { data: Record<string, unknown> }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
