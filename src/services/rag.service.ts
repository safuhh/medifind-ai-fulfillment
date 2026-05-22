export class RAGService {
  // Mock Vector database semantic medicine brand-to-generic index mapping
  private static brandToGenericMap: Record<string, string> = {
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
   * Helper to compute Levenshtein distance between two strings
   */
  private static getLevenshteinDistance(a: string, b: string): number {
    const matrix: number[][] = [];

    for (let i = 0; i <= b.length; i++) {
      matrix[i] = [i];
    }
    for (let j = 0; j <= a.length; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        if (b.charAt(i - 1) === a.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1, // substitution
            matrix[i][j - 1] + 1,     // insertion
            matrix[i - 1][j] + 1      // deletion
          );
        }
      }
    }

    return matrix[b.length][a.length];
  }

  /**
   * Simulates a vector database query / RAG pipeline.
   * Matches the input medicine name against known embeddings/synonyms
   * to resolve the canonical generic molecule identifier.
   * Supports spelling variations using Levenshtein similarity.
   */
  public static async resolveGenericName(medicineName: string): Promise<string> {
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

    // 3. Fuzzy matching: calculate similarity with all known brands and generics
    let bestMatch: string | null = null;
    let highestSimilarity = 0;
    const similarityThreshold = 0.75; // 75% similarity threshold

    // Check brand keys
    for (const brand of Object.keys(this.brandToGenericMap)) {
      const distance = this.getLevenshteinDistance(sanitizedInput, brand);
      const similarity = 1 - distance / Math.max(sanitizedInput.length, brand.length);
      if (similarity > highestSimilarity) {
        highestSimilarity = similarity;
        bestMatch = this.brandToGenericMap[brand];
      }
    }

    // Check generic values
    for (const generic of knownGenerics) {
      const distance = this.getLevenshteinDistance(sanitizedInput, generic);
      const similarity = 1 - distance / Math.max(sanitizedInput.length, generic.length);
      if (similarity > highestSimilarity) {
        highestSimilarity = similarity;
        bestMatch = generic;
      }
    }

    if (highestSimilarity >= similarityThreshold && bestMatch) {
      console.log(`[RAG Service] Fuzzy matched "${medicineName}" to canonical "${bestMatch}" with similarity ${(highestSimilarity * 100).toFixed(1)}%`);
      return bestMatch;
    }

    // 4. Fallback: return the original word parsed as a generic token
    return sanitizedInput;
  }
}

