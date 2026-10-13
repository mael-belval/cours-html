/* ==========================================================================
   quiz.js — quiz d'auto-évaluation
   <form class="quiz" data-quiz>
     <fieldset data-answer="b">
       <legend>Question ?</legend>
       <label><input type="radio" name="q1" value="a"> Réponse A</label>
       <label><input type="radio" name="q1" value="b"> Réponse B</label>
       <p class="explain" hidden>Explication affichée après validation.</p>
     </fieldset>
     <button class="btn btn--primary">Valider</button>
     <p class="quiz__score" role="status"></p>
   </form>
   ========================================================================== */
(function () {
  "use strict";

  function init(form) {
    const questions = [...form.querySelectorAll("fieldset[data-answer]")];
    const score = form.querySelector(".quiz__score");

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let good = 0;
      questions.forEach((fs) => {
        const answer = fs.dataset.answer;
        const chosen = fs.querySelector("input:checked");
        fs.querySelectorAll("label").forEach((l) => l.classList.remove("is-correct", "is-wrong"));
        const right = fs.querySelector(`input[value="${answer}"]`);
        if (right) right.closest("label").classList.add("is-correct");
        if (chosen && chosen.value === answer) good++;
        else if (chosen) chosen.closest("label").classList.add("is-wrong");
        const explain = fs.querySelector(".explain");
        if (explain) explain.hidden = false;
      });
      if (score) {
        const ratio = good / questions.length;
        const word = ratio === 1 ? "Parfait !" : ratio >= 0.6 ? "Bien joué." : "Relis la partie concernée et retente.";
        score.textContent = `Score : ${good} / ${questions.length} — ${word}`;
      }
    });

    form.addEventListener("reset", () => {
      form.querySelectorAll("label").forEach((l) => l.classList.remove("is-correct", "is-wrong"));
      form.querySelectorAll(".explain").forEach((p) => (p.hidden = true));
      if (score) score.textContent = "";
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-quiz]").forEach(init);
  });
})();
