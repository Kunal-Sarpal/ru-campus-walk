/** The Wall of Failures: well-known companies that closed or went bankrupt, told plainly. Public facts only. */
export interface Failure { name: string; years: string; note: string; tint: string }
export const FAILURES: readonly Failure[] = [
  { name: 'Kodak', years: '1888 to bankruptcy, 2012', note: 'One of its engineers built a digital camera in 1975. Film stayed the main business.', tint: '#d99a1c' },
  { name: 'Blockbuster', years: '1985 to bankruptcy, 2010', note: 'Around 9,000 video shops at its peak. Viewers moved to post and then streaming.', tint: '#2b4f9e' },
  { name: 'Pan Am', years: '1927 to 1991', note: 'Made long-haul flying ordinary. Fuel costs, debt and lost routes ended it.', tint: '#3f86b8' },
  { name: 'Kingfisher Airlines', years: '2005 to 2012', note: 'Grew fast and flew full service. Debt grew faster.', tint: '#b3262e' },
  { name: 'Pets.com', years: '1998 to 2000', note: 'Went public in February 2000 and closed that November. Shipping cost more than it earned.', tint: '#4b8f55' },
  { name: 'Webvan', years: '1996 to 2001', note: 'Groceries by van, years early. Built warehouses before it had the orders.', tint: '#6a4b8f' },
  { name: 'Polaroid', years: '1937 to bankruptcy, 2001', note: 'Owned instant photos until digital cameras made every photo instant.', tint: '#2f3439' },
  { name: 'Commodore', years: '1954 to bankruptcy, 1994', note: 'Sold millions of home computers, then fell behind the next generation.', tint: '#7b5a3a' },
  { name: 'Lehman Brothers', years: '1850 to bankruptcy, 2008', note: 'Borrowed heavily to hold property loans. Confidence went in days.', tint: '#3d5a4a' },
  { name: 'Quibi', years: 'April to December, 2020', note: 'Short shows for the commute, launched when nobody was commuting.', tint: '#c2557a' },
]
