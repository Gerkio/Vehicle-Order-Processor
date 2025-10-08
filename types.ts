export interface Dealer {
  name: string;
  code: string;
  address: string;
}

export interface Metadata {
  order_number: string;
  order_date: string;
  vin: string;
  production_date?: string;
}

export interface Vehicle {
  year: number;
  make: string;
  model: string;
  vin: string;
  exterior_color: string;
  interior_color: string;
  base_msrp: number;
}

export interface CommercialFan {
  code: string;
  description: string;
  msrp: number;
  invoice: number;
  page_span?: number[];
  confidence?: number;
}

export interface Equipment extends CommercialFan {}

export interface Totals {
  base_msrp: number;
  total_options: number;
  destination_charge: number;
  total_msrp: number;
}

export interface OrderDetails {
  priority: string;
  order_type: string;
  customer_name?: string;
}

export interface PriceOrderConfirmation {
  document_type: string;
  pages: number;
  dealer: Dealer;
  metadata: Metadata;
  vehicle: Vehicle;
  packages: CommercialFan[];
  paint_seat_trim: CommercialFan[];
  options: CommercialFan[];
  non_equipment: CommercialFan[];
  commercial_fan: CommercialFan;
  destination_fees: { [key: string]: number };
  totals: Totals;
  order_details: OrderDetails;
  header_notes?: string[];
  footer_notes?: string[];
}

export interface Section<T> {
  title: string;
  items: T[];
}

export interface Sections {
  standard_equipment: Section<Equipment>;
  optional_equipment: Section<Equipment>;
  fleet_options?: Section<Equipment>;
}

export interface OptionsReport {
  document_type: string;
  pages: number;
  metadata: Metadata;
  sections: Sections;
  header_notes?: string[];
  footer_notes?: string[];
}

// Unified data structure for the application state and final output
export interface UnifiedData extends PriceOrderConfirmation {
  standard_equipment: Equipment[];
}
