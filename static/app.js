const form = document.querySelector("#question-form");
const questionInput = document.querySelector("#question");
const charCurrent = document.querySelector("#char-current");
const submitButton = document.querySelector("#submit-button");
const statusMessage = document.querySelector("#status");
const statusText = document.querySelector("#status-text");
const resultSection = document.querySelector("#result");
const responsePanel = document.querySelector(".response-panel");
const responseEmpty = document.querySelector("#response-empty");
const emptyMessage = document.querySelector("#empty-message");
const responseStatus = document.querySelector("#response-status");
const routeBadge = document.querySelector("#route-badge");
const blockedNotice = document.querySelector("#blocked-notice");
const finalAnswer = document.querySelector("#final-answer");
const reviewText = document.querySelector("#review");
const reviewDetails = document.querySelector("#review-details");
const traceText = document.querySelector("#trace");
const workflowPanel = document.querySelector(".workflow-panel");
const workflowSteps = [...document.querySelectorAll(".workflow-step")];
const buttonLabel = document.querySelector(".button-label");

if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  [document.querySelector(".composer-panel"), responsePanel].forEach((panel) => {
    panel.addEventListener("pointermove", (event) => {
      const bounds = panel.getBoundingClientRect();
      panel.style.setProperty("--pointer-x", `${event.clientX - bounds.left}px`);
      panel.style.setProperty("--pointer-y", `${event.clientY - bounds.top}px`);
    });
    panel.addEventListener("pointerleave", () => {
      panel.style.removeProperty("--pointer-x");
      panel.style.removeProperty("--pointer-y");
    });
  });
}

function showTrace(trace, activeStep = null) {
  const completedSteps = new Set(
    trace.map((step) =>
      ["technical", "billing", "general"].includes(step) ? "specialist" : step,
    ),
  );
  workflowSteps.forEach((step) => {
    if (completedSteps.has(step.dataset.step)) {
      step.dataset.state = "done";
    } else if (step.dataset.step === activeStep) {
      step.dataset.state = "active";
    } else {
      step.dataset.state = "pending";
    }
  });
}

questionInput.addEventListener("input", () => {
  charCurrent.textContent = questionInput.value.length;
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const question = questionInput.value.trim();
  if (!question) {
    statusText.textContent = "Enter a question before submitting.";
    statusMessage.classList.add("error");
    return;
  }

  submitButton.disabled = true;
  resultSection.hidden = true;
  responseEmpty.hidden = false;
  emptyMessage.textContent = "The guardrail is checking your question...";
  responseStatus.textContent = "Processing";
  routeBadge.hidden = true;
  workflowPanel.classList.add("is-processing");
  responsePanel.classList.add("is-processing");
  showTrace([], "guardrail");
  buttonLabel.textContent = "Working...";
  statusMessage.classList.remove("error");
  statusMessage.classList.add("is-loading");
  statusText.textContent = "Checking your question and contacting the agents...";

  try {
    const response = await fetch("/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    });
    const payload = await response.json();

    if (!response.ok) {
      const message =
        typeof payload.detail === "string"
          ? payload.detail
          : "The request could not be completed.";
      throw new Error(message);
    }

    routeBadge.textContent = payload.blocked ? "blocked" : payload.route;
    routeBadge.hidden = false;
    responseStatus.textContent = payload.blocked ? "Blocked" : "Reviewed";
    responseEmpty.hidden = true;
    blockedNotice.hidden = !payload.blocked;
    finalAnswer.textContent = payload.final_answer;
    reviewText.textContent = payload.review || "No review was produced.";
    reviewDetails.hidden = payload.blocked || !payload.review;
    traceText.textContent = payload.trace.join(" -> ");
    showTrace(payload.trace);
    resultSection.hidden = false;
    statusText.textContent = "Done.";
    if (window.matchMedia("(max-width: 660px)").matches) {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      responsePanel.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "nearest",
      });
    }
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "The request failed unexpectedly.";
    statusText.textContent = message;
    emptyMessage.textContent = message;
    responseStatus.textContent = "Request failed";
    statusMessage.classList.add("error");
  } finally {
    submitButton.disabled = false;
    buttonLabel.textContent = "Send to agents";
    statusMessage.classList.remove("is-loading");
    workflowPanel.classList.remove("is-processing");
    responsePanel.classList.remove("is-processing");
  }
});
