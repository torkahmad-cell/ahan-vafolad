export const TRADE_STATES = Object.freeze([
  "terms_pending","terms_agreed","carrier_assigned","loading","loaded","in_transit",
  "arrived","payment_pending","payment_confirmed","delivery_authorized","delivered",
  "closed","exception_open","cancelled","return_review","returned"
]);
const transitions = {
  terms_pending:["terms_agreed","cancelled"],
  terms_agreed:["carrier_assigned","cancelled"],
  carrier_assigned:["loading","cancelled"],
  loading:["loaded","exception_open"],
  loaded:["in_transit","exception_open"],
  in_transit:["arrived","exception_open"],
  arrived:["payment_pending","exception_open"],
  payment_pending:["payment_confirmed","exception_open"],
  payment_confirmed:["delivery_authorized","exception_open"],
  delivery_authorized:["delivered","exception_open"],
  delivered:["closed","exception_open"],
  exception_open:["return_review","delivery_authorized","cancelled"],
  return_review:["returned","cancelled"],
  closed:[], cancelled:[], returned:[]
};
export function canTransition(from, to) { return (transitions[from] || []).includes(to); }
export function assertTransition(from, to) {
  if (!canTransition(from, to)) throw new Error(`Invalid MIRSST transition: ${from} -> ${to}`);
}
