
const pool = require("../db");

/**
 * Shared search service for traditional and natural language search.
 *
 * Centralizing SQL construction ensures both endpoints use
 * consistent filtering, pagination, and parameterized queries.
 *
 * Traditional search uses exact bedroom and bathroom matching,
 * while natural language search supports minimum matching.
 */
async function searchProperties(filters = {}) {
  const {
    city,
    zipcode,
    minPrice,
    maxPrice,
    beds,
    baths,
    minYearBuilt,
    maxYearBuilt,
    limit = 20,
    offset = 0,
    matchMinimumBedsAndBaths = false,
  } = filters;

  // Keep SQL conditions and parameter values in matching order.
  // User-provided values remain separate from SQL syntax to
  // prevent SQL injection and parameter-ordering bugs.
  const conditions = [];
  const values = [];

  // Normalize both sides because legacy MLS city names may
  // contain inconsistent capitalization or extra whitespace.
  if (city !== undefined && city !== null) {
    conditions.push(
      "LOWER(TRIM(L_City)) = LOWER(TRIM(?))"
    );
    values.push(city.trim());
  }

  // ZIP codes remain strings to preserve leading zeros.
  if (zipcode !== undefined && zipcode !== null) {
    conditions.push("L_Zip = ?");
    values.push(zipcode.trim());
  }

  // Explicit null checks preserve zero as a valid numeric
  // filter instead of incorrectly treating it as missing.
  if (minPrice !== undefined && minPrice !== null) {
    conditions.push("L_SystemPrice >= ?");
    values.push(minPrice);
  }

  if (maxPrice !== undefined && maxPrice !== null) {
    conditions.push("L_SystemPrice <= ?");
    values.push(maxPrice);
  }

  // Natural language requests interpret a bedroom count as
  // a minimum, whereas traditional filters use exact matching.
  if (beds !== undefined && beds !== null) {
    const operator = matchMinimumBedsAndBaths ? ">=" : "=";

    conditions.push(`L_Keyword2 ${operator} ?`);
    values.push(beds);
  }

  // The operator is selected internally, never supplied
  // directly by the user.
  if (baths !== undefined && baths !== null) {
    const operator = matchMinimumBedsAndBaths ? ">=" : "=";

    conditions.push(`LM_Dec_3 ${operator} ?`);
    values.push(baths);
  }

  // Construction-year filters support natural language
  // requests such as properties built after a given year.
  if (minYearBuilt !== undefined && minYearBuilt !== null) {
    conditions.push("YearBuilt >= ?");
    values.push(minYearBuilt);
  }

  if (maxYearBuilt !== undefined && maxYearBuilt !== null) {
    conditions.push("YearBuilt <= ?");
    values.push(maxYearBuilt);
  }

  // Combine active filters with AND so each returned property
  // satisfies every requested condition.
  const whereClause =
    conditions.length > 0
      ? `WHERE ${conditions.join(" AND ")}`
      : "";

  // Count matching records before applying pagination so the
  // frontend can calculate the total number of available pages.
  const [countRows] = await pool.query(
    `
    SELECT COUNT(*) AS total
    FROM rets_property
    ${whereClause}
    `,
    values
  );

  // Reuse the same WHERE clause and filter parameters so the
  // total count remains consistent with the search results.
  // A deterministic listing order also makes pagination stable
  // when the underlying dataset remains unchanged.
  const [properties] = await pool.query(
    `
    SELECT *
    FROM rets_property
    ${whereClause}
    ORDER BY L_ListingID
    LIMIT ?
    OFFSET ?
    `,
    [...values, limit, offset]
  );

  return {
    total: Number(countRows[0].total),
    limit,
    offset,
    results: properties,
  };
}

module.exports = {
  searchProperties,
};
