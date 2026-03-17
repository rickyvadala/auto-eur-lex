# Jaume I

A Zapier-compatible pipeline that monitors the EU Official Journal for new publications matching trade and customs keywords, using the EU Publications Office SPARQL endpoint.

## How it works

The pipeline runs three sequential steps, each simulating a Zapier Code block:

1. **Keywords** (`src/zapier/1-keywords.js`) - Defines a list of trade/customs keywords (e.g. anti-dumping, tariff, sanctions) and today's date.
2. **SPARQL Query** (`src/zapier/2-sparql.js`) - Queries the [EU Publications Office SPARQL endpoint](https://publications.europa.eu/webapi/rdf/sparql) for Official Journal documents published today that match any keyword.
3. **Email Formatting** (`src/zapier/3-email.js`) - Formats the results into a plain-text email summary with CELEX links.

The entry point (`index.js`) orchestrates these steps locally using Node's `vm` module, replicating Zapier's sandboxed execution environment.

## Prerequisites

- Node.js >= 18 (uses native `fetch`)

## Setup

```bash
npm install
```

## Usage

```bash
npm run run
```

This executes the full pipeline and prints the formatted email output to the console.

## Formatting

```bash
npm run format
```

Uses Prettier with the project's `.prettierrc` config.

## Project structure

```
index.js              # Pipeline runner (Zapier sandbox simulator)
src/zapier/
  1-keywords.js       # Step 1: keyword list + date
  2-sparql.js         # Step 2: SPARQL query against EU Publications
  3-email.js          # Step 3: email body formatter
```

## License

ISC
