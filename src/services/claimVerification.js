class ClaimVerificationService {
  /**
   * Calculates similarity score between claimant input and true item trait
   */
  evaluateClaimMatch(submittedAnswer, trueSecret) {
    if (!submittedAnswer || !trueSecret) return 0;
    
    const cleanAnswer = submittedAnswer.toLowerCase().trim();
    const cleanSecret = trueSecret.toLowerCase().trim();

    const words = cleanAnswer.split(/\s+/);
    let matchedWords = 0;

    words.forEach(word => {
      if (word.length > 2 && cleanSecret.includes(word)) {
        matchedWords++;
      }
    });

    const score = matchedWords / Math.max(words.length, 1);
    return parseFloat(score.toFixed(2));
  }
}

module.exports = new ClaimVerificationService();