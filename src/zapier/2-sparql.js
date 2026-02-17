// Zapier Code Block 2: SPARQL Data Retrieval
// Input: inputData.keywords (JSON string), inputData.date (string)
// Output: date (string), line_items (JSON string)

const keywords = JSON.parse(inputData.keywords);
const date = inputData.date;

const SPARQL_ENDPOINT = 'https://publications.europa.eu/webapi/rdf/sparql';

const escapeRegexForSparql = (str) =>
  str.replace(/[.*+?^${}()|[\]\\]/g, '\\\\$&');

const buildKeywordFilters = (keywords) =>
  keywords
    .map(
      (k) =>
        `REGEX(?title, "(^|[^a-zA-Z])${escapeRegexForSparql(k)}([^a-zA-Z]|$)", "i")`,
    )
    .join(' || ');

const query = `
PREFIX cdm: <http://publications.europa.eu/ontology/cdm#>

SELECT DISTINCT ?work ?title ?ojDate ?celex
WHERE {
  ?work cdm:official-journal-act_date_publication ?ojDate .
  ?work cdm:resource_legal_id_celex ?celex .
  ?expr cdm:expression_belongs_to_work ?work .
  ?expr cdm:expression_title ?title .
  FILTER(lang(?title) = 'en')
  FILTER(?ojDate = "${date}"^^xsd:date)
  FILTER(${buildKeywordFilters(keywords)})
}
ORDER BY DESC(?ojDate)
LIMIT 100
`;

const getSeries = (celex) => {
  const sector = celex.charAt(0);
  switch (sector) {
    case '3':
      return 'L-series';
    case '5':
    case 'C':
      return 'C-series';
    case '1':
    case '2':
      return 'Treaties/Agreements';
    case '6':
      return 'Case-law';
    default:
      return 'Other';
  }
};

const response = await fetch(
  `${SPARQL_ENDPOINT}?${new URLSearchParams({query})}`,
  {
    headers: {Accept: 'application/json'},
  },
);

if (!response.ok) {
  throw new Error(`HTTP ${response.status}: ${response.statusText}`);
}

const data = await response.json();

const matchesKeyword = (title, keyword) => {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(^|[^a-zA-Z])${escaped}([^a-zA-Z]|$)`, 'i').test(title);
};

const line_items = data.results.bindings.map((item) => {
  const celex = item.celex?.value || '';
  const title = item.title?.value || '';
  return {
    celex,
    title,
    url: celex
      ? `https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:${celex}`
      : '',
    series: getSeries(celex),
    matched_keywords: keywords
      .filter((k) => matchesKeyword(title, k))
      .join(', '),
  };
});

output = {date, line_items: JSON.stringify(line_items)};
