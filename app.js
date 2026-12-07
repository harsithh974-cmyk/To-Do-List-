(() => {
  "use strict";

  const STORAGE_KEY = "my_task_manager_tasks";
  const SVG_NS = "http://www.w3.org/2000/svg";

  /** @type {Array<{ id: number, text: string, done: boolean }>} */
  let tasks = [];
  let currentFilter = "all";
  let lastAddedId = null;

  // DOM Elements
  const taskForm = document.getElementById("task-form");
  const taskInput = document.getElementById("task-input");
  const inputFeedback = document.getElementById("input-feedback");
  const taskList = document.getElementById("task-list");
  const filterGroup = document.querySelector(".filter-group");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const clearCompletedBtn = document.getElementById("clear-completed-btn");
  const taskCounter = document.getElementById("task-counter");
  const statTotal = document.getElementById("stat-total");
  const statRemaining = document.getElementById("stat-remaining");
  const statCompleted = document.getElementById("stat-completed");
  const progressFill = document.getElementById("progress-fill");
  const allDoneBanner = document.getElementById("all-done-banner");
  const emptyState = document.getElementById("empty-state");
  const emptyTitle = document.getElementById("empty-title");
  const emptyDescription = document.getElementById("empty-description");

  /**
   * Generate a unique numeric ID for a new task.
   * @returns {number}
   */
  function generateTaskId() {
    const maxId = tasks.reduce((max, task) => Math.max(max, task.id), 0);
    return maxId + 1;
  }

  /**
   * Persist the tasks array to browser LocalStorage.
   */
  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
      console.error("Failed to save tasks to LocalStorage:", error);
    }
  }

  /**
   * Load tasks from browser LocalStorage safely, handling corrupted data.
   */
  function load() {
    try {
      const storedData = localStorage.getItem(STORAGE_KEY);
      if (!storedData) {
        tasks = [];
        return;
      }

      const parsed = JSON.parse(storedData);
      if (!Array.isArray(parsed)) {
        throw new Error("Stored tasks data is not an array.");
      }

      const usedIds = new Set();
      let nextFallbackId = 1;

      tasks = parsed
        .filter((item) => item && typeof item === "object" && typeof item.text === "string")
        .map((item) => {
          const trimmedText = item.text.trim();
          if (!trimmedText) {
            return null;
          }

          let numericId = Number(item.id);
          if (!Number.isInteger(numericId) || numericId <= 0 || usedIds.has(numericId)) {
            while (usedIds.has(nextFallbackId)) {
              nextFallbackId += 1;
            }
            numericId = nextFallbackId;
          }
          usedIds.add(numericId);

          return {
            id: numericId,
            text: trimmedText,
            done: Boolean(item.done)
          };
        })
        .filter(Boolean);
    } catch (error) {
      console.warn("Corrupted LocalStorage data detected. Resetting tasks.", error);
      tasks = [];
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (cleanupError) {
        console.error("Failed to clear corrupted LocalStorage key:", cleanupError);
      }
    }
  }

  /**
   * Create an inline SVG element using DOM APIs.
   * @param {string} viewBox
   * @param {Array<{ tag: string, attrs: Record<string, string> }>} shapes
   * @returns {SVGSVGElement}
   */
  function createSvgIcon(viewBox, shapes) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", viewBox);
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");

    for (const shape of shapes) {
      const element = document.createElementNS(SVG_NS, shape.tag);
      for (const [key, value] of Object.entries(shape.attrs)) {
        element.setAttribute(key, value);
      }
      svg.appendChild(element);
    }

    return svg;
  }

  /**
   * Build a single task list item element safely using textContent.
   * @param {{ id: number, text: string, done: boolean }} task
   * @returns {HTMLLIElement}
   */
  function createTaskElement(task) {
    const li = document.createElement("li");
    li.className = "task-item";
    li.dataset.id = String(task.id);

    if (task.done) {
      li.classList.add("is-completed");
    }

    if (task.id === lastAddedId) {
      li.classList.add("task-item--entering");
    }

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "task-toggle";
    toggleBtn.dataset.action = "toggle";
    toggleBtn.setAttribute("aria-pressed", String(task.done));
    toggleBtn.setAttribute(
      "aria-label",
      task.done ? `Mark "${task.text}" as incomplete` : `Mark "${task.text}" as completed`
    );

    const checkIcon = createSvgIcon("0 0 24 24", [
      {
        tag: "polyline",
        attrs: { points: "20 6 9 17 4 12", "stroke-width": "3" }
      }
    ]);
    toggleBtn.appendChild(checkIcon);

    const textSpan = document.createElement("span");
    textSpan.className = "task-text";
    textSpan.textContent = task.text;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn-delete";
    deleteBtn.dataset.action = "delete";
    deleteBtn.setAttribute("aria-label", `Delete "${task.text}"`);
    deleteBtn.title = "Delete task";

    const trashIcon = createSvgIcon("0 0 24 24", [
      { tag: "polyline", attrs: { points: "3 6 5 6 21 6", "stroke-width": "2" } },
      { tag: "path", attrs: { d: "M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6", "stroke-width": "2" } },
      { tag: "path", attrs: { d: "M10 11v6", "stroke-width": "2" } },
      { tag: "path", attrs: { d: "M14 11v6", "stroke-width": "2" } }
    ]);
    deleteBtn.appendChild(trashIcon);

    li.appendChild(toggleBtn);
    li.appendChild(textSpan);
    li.appendChild(deleteBtn);

    return li;
  }

  /**
   * Return tasks matching the currently selected filter.
   * @returns {Array<{ id: number, text: string, done: boolean }>}
   */
  function getFilteredTasks() {
    if (currentFilter === "active") {
      return tasks.filter((task) => !task.done);
    }
    if (currentFilter === "completed") {
      return tasks.filter((task) => task.done);
    }
    return tasks;
  }

  /**
   * Update counters, progress bar, banner, and Clear Completed button.
   */
  function updateStatistics() {
    const totalCount = tasks.length;
    const completedCount = tasks.filter((task) => task.done).length;
    const remainingCount = totalCount - completedCount;
    const completionPercent = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

    statTotal.textContent = String(totalCount);
    statRemaining.textContent = String(remainingCount);
    statCompleted.textContent = String(completedCount);
    taskCounter.textContent = `${remainingCount} ${remainingCount === 1 ? "task" : "tasks"} remaining`;
    progressFill.style.width = `${completionPercent}%`;

    clearCompletedBtn.disabled = completedCount === 0;
    allDoneBanner.hidden = !(totalCount > 0 && remainingCount === 0);
  }

  /**
   * Update empty state visibility and contextual messaging.
   * @param {number} visibleCount
   */
  function updateEmptyState(visibleCount) {
    if (visibleCount > 0) {
      emptyState.hidden = true;
      return;
    }

    emptyState.hidden = false;

    if (tasks.length === 0) {
      emptyTitle.textContent = "No tasks yet";
      emptyDescription.textContent = "Add your first task above to start organizing your day.";
    } else if (currentFilter === "active") {
      emptyTitle.textContent = "No active tasks";
      emptyDescription.textContent = "All your tasks are completed. Great work!";
    } else {
      emptyTitle.textContent = "No completed tasks";
      emptyDescription.textContent = "Complete a task to see it listed here.";
    }
  }

  /**
   * Rebuild the task list and synchronize all UI state from the tasks array.
   */
  function render() {
    const filteredTasks = getFilteredTasks();
    const fragment = document.createDocumentFragment();

    for (const task of filteredTasks) {
      fragment.appendChild(createTaskElement(task));
    }

    taskList.replaceChildren(fragment);
    lastAddedId = null;

    updateStatistics();
    updateEmptyState(filteredTasks.length);
  }

  /**
   * Show or clear input validation feedback.
   * @param {string} message
   */
  function setInputFeedback(message) {
    inputFeedback.textContent = message;
    if (message) {
      taskInput.classList.remove("is-invalid");
      // Force reflow so repeat empty submissions replay the shake animation
      void taskInput.offsetWidth;
      taskInput.classList.add("is-invalid");
    } else {
      taskInput.classList.remove("is-invalid");
    }
  }

  /**
   * Add a new task from validated text.
   * @param {string} rawText
   */
  function addTask(rawText) {
    const text = rawText.trim();
    if (!text) {
      setInputFeedback("Please enter a task before adding.");
      taskInput.focus();
      return;
    }

    setInputFeedback("");

    const newTask = {
      id: generateTaskId(),
      text,
      done: false
    };

    tasks.push(newTask);
    lastAddedId = newTask.id;
    save();
    render();

    taskInput.value = "";
    taskInput.focus();
  }

  /**
   * Toggle completion status of a task by ID.
   * @param {number} taskId
   */
  function toggleTask(taskId) {
    const target = tasks.find((task) => task.id === taskId);
    if (!target) {
      return;
    }

    target.done = !target.done;
    save();
    render();
  }

  /**
   * Delete a task by ID with a smooth exit animation.
   * @param {number} taskId
   * @param {HTMLLIElement | null} listItem
   */
  function deleteTask(taskId, listItem) {
    const removeFromState = () => {
      tasks = tasks.filter((task) => task.id !== taskId);
      save();
      render();
    };

    if (!listItem) {
      removeFromState();
      return;
    }

    if (listItem.dataset.removing === "true") {
      return;
    }
    listItem.dataset.removing = "true";
    listItem.classList.add("task-item--removing");

    let completed = false;
    const finalize = () => {
      if (completed) {
        return;
      }
      completed = true;
      removeFromState();
    };

    listItem.addEventListener("animationend", finalize, { once: true });
    setTimeout(finalize, 250);
  }

  /**
   * Remove all completed tasks.
   */
  function clearCompletedTasks() {
    const hasCompleted = tasks.some((task) => task.done);
    if (!hasCompleted) {
      return;
    }

    tasks = tasks.filter((task) => !task.done);
    save();
    render();
  }

  /**
   * Change the active task filter and update tab states.
   * @param {string} nextFilter
   */
  function setFilter(nextFilter) {
    if (!["all", "active", "completed"].includes(nextFilter)) {
      return;
    }

    currentFilter = nextFilter;

    filterButtons.forEach((button) => {
      const isSelected = button.dataset.filter === currentFilter;
      button.classList.toggle("is-active", isSelected);
      button.setAttribute("aria-selected", String(isSelected));
    });

    render();
  }

  // Event Listeners
  taskForm.addEventListener("submit", (event) => {
    event.preventDefault();
    addTask(taskInput.value);
  });

  taskInput.addEventListener("input", () => {
    if (inputFeedback.textContent) {
      setInputFeedback("");
    }
  });

  // Event delegation for task completion and deletion
  taskList.addEventListener("click", (event) => {
    const actionButton = event.target.closest("[data-action]");
    if (!actionButton) {
      return;
    }

    const listItem = actionButton.closest(".task-item");
    if (!listItem) {
      return;
    }

    const taskId = Number(listItem.dataset.id);
    if (!Number.isInteger(taskId)) {
      return;
    }

    const action = actionButton.dataset.action;
    if (action === "toggle") {
      toggleTask(taskId);
    } else if (action === "delete") {
      deleteTask(taskId, listItem);
    }
  });

  filterGroup.addEventListener("click", (event) => {
    const filterButton = event.target.closest(".filter-btn");
    if (!filterButton) {
      return;
    }
    setFilter(filterButton.dataset.filter);
  });

  clearCompletedBtn.addEventListener("click", clearCompletedTasks);

  // Initialize application on page load
  document.addEventListener("DOMContentLoaded", () => {
    load();
    render();
  });
})();
