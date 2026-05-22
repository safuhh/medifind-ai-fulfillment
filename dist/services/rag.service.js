"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RAGService = void 0;
class RAGService {
    // Mock Vector database semantic medicine brand-to-generic index mapping
    static brandToGenericMap = {
        advil: "ibuprofen",
        motrin: "ibuprofen",
        nurofen: "ibuprofen",
        tylenol: "paracetamol",
        panadol: "paracetamol",
        calpol: "paracetamol",
        acetaminophen: "paracetamol",
        lipitor: "atorvastatin",
        glucophage: "metformin",
        zoloft: "sertraline",
        prozac: "fluoxetine",
        ventolin: "albuterol",
        proair: "albuterol",
        nexium: "esomeprazole",
        prilosec: "omeprazole",
        synthroid: "levothyroxine",
        amoxil: "amoxicillin",
        augmentin: "amoxicillin-clavulanate",
        claritin: "loratadine",
        zyrtec: "cetirizine",
        allegra: "fexofenadine",
    };
    /**
     * Simulates a vector database query / RAG pipeline.
     * Matches the input medicine name against known embeddings/synonyms
     * to resolve the canonical generic molecule identifier.
     */
    static async resolveGenericName(medicineName) {
        const sanitizedInput = medicineName.trim().toLowerCase();
        // 1. Direct match in local dictionary (mimicking high-similarity match)
        if (this.brandToGenericMap[sanitizedInput]) {
            return this.brandToGenericMap[sanitizedInput];
        }
        // 2. Mock vector retrieval: if the word is already a generic name, return it
        const knownGenerics = Object.values(this.brandToGenericMap);
        if (knownGenerics.includes(sanitizedInput)) {
            return sanitizedInput;
        }
        // 3. Fallback: return the original word parsed as a generic token
        return sanitizedInput;
    }
}
exports.RAGService = RAGService;
