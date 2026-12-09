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

  // Le résultat n'est jamais signalé par la seule couleur : un texte l'accompagne
  function mark(label, text) {
    const m = document.createElement("strong");
    m.className = "quiz__mark";
    m.textContent = text;
    label.querySelector(".quiz__text").prepend(m);
  }
  function clear(scope) {
    scope.querySelectorAll("label").forEach((l) => l.classList.remove("is-correct", "is-wrong"));
    scope.querySelectorAll(".quiz__mark").forEach((m) => m.remove());
  }

  // Identifiant stable d'un quiz : « nom-de-page#numéro » (numéro = rang du quiz dans la page, à partir de 1).
  // Il n'est mémorisé qu'en cas de score parfait (« réussi »), jamais retiré ensuite : voir window.R102.progress.
  function quizId(form) {
    const page = (location.pathname.match(/([^/]+?)(?:\.html)?$/) || [])[1] || "index";
    const n = [...document.querySelectorAll("[data-quiz]")].indexOf(form) + 1;
    return `${page.replace(/[^\w-]/g, "-")}#${n}`;
  }

  function init(form) {
    const id = quizId(form);
    const questions = [...form.querySelectorAll("fieldset[data-answer]")];
    const score = form.querySelector(".quiz__score");

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let good = 0;
      questions.forEach((fs) => {
        const answer = fs.dataset.answer;
        const chosen = fs.querySelector("input:checked");
        clear(fs);
        const right = fs.querySelector(`input[value="${answer}"]`);
        if (right) { right.closest("label").classList.add("is-correct"); mark(right.closest("label"), "Bonne réponse"); }
        if (chosen && chosen.value === answer) good++;
        else if (chosen) { chosen.closest("label").classList.add("is-wrong"); mark(chosen.closest("label"), "Ta réponse : incorrecte"); }
        // Explication de chaque proposition (pourquoi elle convient ou non)
        fs.querySelectorAll(".why").forEach((w) => (w.hidden = false));
        const explain = fs.querySelector(".explain");
        if (explain) explain.hidden = false;
      });
      if (score) {
        const ratio = good / questions.length;
        const word = ratio === 1 ? "Parfait !" : ratio >= 0.6 ? "Bien joué." : "Relis la partie concernée et retente.";
        score.textContent = `Score : ${good} / ${questions.length} — ${word}`;
        if (ratio === 1 && window.R102) window.R102.progress.markQuizDone(id);
      }
    });

    form.addEventListener("reset", () => {
      clear(form);
      form.querySelectorAll(".explain, .why").forEach((p) => (p.hidden = true));
      if (score) score.textContent = "";
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-quiz]").forEach(init);
  });
})();
