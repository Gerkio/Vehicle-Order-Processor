import { Type } from "@google/genai";

const DealerSchema = {
    type: Type.OBJECT,
    properties: {
        name: { type: Type.STRING },
        code: { type: Type.STRING },
        address: { type: Type.STRING },
    },
    required: ["name", "code", "address"],
};

const MetadataSchema = {
    type: Type.OBJECT,
    properties: {
        order_number: { type: Type.STRING },
        order_date: { type: Type.STRING },
        vin: { type: Type.STRING },
        production_date: { type: Type.STRING, description: "Optional production date" },
    },
    required: ["order_number", "order_date", "vin"],
};

const VehicleSchema = {
    type: Type.OBJECT,
    properties: {
        year: { type: Type.INTEGER },
        make: { type: Type.STRING },
        model: { type: Type.STRING },
        vin: { type: Type.STRING },
        exterior_color: { type: Type.STRING },
        interior_color: { type: Type.STRING },
        base_msrp: { type: Type.NUMBER },
    },
    required: ["year", "make", "model", "vin", "exterior_color", "interior_color", "base_msrp"],
};

const CommercialFanSchema = {
    type: Type.OBJECT,
    properties: {
        code: { type: Type.STRING },
        description: { type: Type.STRING },
        msrp: { type: Type.NUMBER },
        invoice: { type: Type.NUMBER },
        page_span: { type: Type.ARRAY, items: { type: Type.INTEGER } },
        confidence: { type: Type.NUMBER },
    },
    required: ["code", "description", "msrp", "invoice"],
};

const TotalsSchema = {
    type: Type.OBJECT,
    properties: {
        base_msrp: { type: Type.NUMBER },
        total_options: { type: Type.NUMBER },
        destination_charge: { type: Type.NUMBER },
        total_msrp: { type: Type.NUMBER },
    },
    required: ["base_msrp", "total_options", "destination_charge", "total_msrp"],
};

const OrderDetailsSchema = {
    type: Type.OBJECT,
    properties: {
        priority: { type: Type.STRING },
        order_type: { type: Type.STRING },
        customer_name: { type: Type.STRING, description: "Optional customer name" },
    },
    required: ["priority", "order_type"],
};

export const PriceOrderConfirmationSchema = {
    type: Type.OBJECT,
    properties: {
        document_type: { type: Type.STRING },
        pages: { type: Type.INTEGER },
        dealer: DealerSchema,
        metadata: MetadataSchema,
        vehicle: VehicleSchema,
        packages: { type: Type.ARRAY, items: CommercialFanSchema },
        paint_seat_trim: { type: Type.ARRAY, items: CommercialFanSchema },
        options: { type: Type.ARRAY, items: CommercialFanSchema },
        non_equipment: { type: Type.ARRAY, items: CommercialFanSchema },
        commercial_fan: CommercialFanSchema,
        destination_fees: { 
            type: Type.OBJECT,
            properties: {
                destination_charge: { type: Type.NUMBER }
            }
        },
        totals: TotalsSchema,
        order_details: OrderDetailsSchema,
        header_notes: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Miscellaneous notes, disclaimers, or text from the document header." },
        footer_notes: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Miscellaneous notes, disclaimers, or text from the document footer." },
    },
    required: ["document_type", "pages", "dealer", "metadata", "vehicle", "packages", "paint_seat_trim", "options", "totals", "order_details"],
};


const EquipmentSchema = CommercialFanSchema;

const SectionSchema = {
    type: Type.OBJECT,
    properties: {
        title: { type: Type.STRING },
        items: { type: Type.ARRAY, items: EquipmentSchema },
    },
    required: ["title", "items"],
};

export const OptionsReportSchema = {
    type: Type.OBJECT,
    properties: {
        document_type: { type: Type.STRING },
        pages: { type: Type.INTEGER },
        metadata: MetadataSchema,
        sections: {
            type: Type.OBJECT,
            properties: {
                standard_equipment: SectionSchema,
                optional_equipment: SectionSchema,
                fleet_options: { ...SectionSchema, description: "Optional fleet options section" },
            },
            required: ["standard_equipment", "optional_equipment"],
        },
        header_notes: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Miscellaneous notes, disclaimers, or text from the document header." },
        footer_notes: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Miscellaneous notes, disclaimers, or text from the document footer." },
    },
    required: ["document_type", "pages", "metadata", "sections"],
};
