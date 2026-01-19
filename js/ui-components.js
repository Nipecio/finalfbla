// Generic UI component creation functions
function createClaimItLogo(className = "") {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "1em");
  svg.setAttribute("height", "1em");
  if (className) svg.className = className;

  svg.innerHTML = `
    <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/>
    <path d="M8 12l2 2 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
  `;
  return svg;
}

function createButton(
  text,
  variant = "primary",
  size = "default",
  asChild = false,
  onClick = () => {},
  disabled = false,
  className = ""
) {
  const btn = document.createElement(asChild ? "a" : "button");
  btn.className = `button button-${variant} ${className}`;
  if (size !== "default") btn.classList.add(`button-${size}`);
  btn.textContent = text;
  btn.disabled = disabled;
  if (onClick) btn.addEventListener("click", onClick);
  return btn;
}

function createCard(title, description, content, footer, className = "") {
  const card = document.createElement("div");
  card.className = `card ${className}`;

  const header = document.createElement("div");
  header.className = "card-header";
  const titleElem = document.createElement("div");
  titleElem.className = "card-title";
  titleElem.textContent = title;
  header.appendChild(titleElem);
  if (description) {
    const descElem = document.createElement("div");
    descElem.className = "card-description";
    descElem.textContent = description;
    header.appendChild(descElem);
  }
  card.appendChild(header);

  const contentElem = document.createElement("div");
  contentElem.className = "card-content";
  if (typeof content === "string") {
    contentElem.innerHTML = content;
  } else if (content instanceof HTMLElement) {
    contentElem.appendChild(content);
  } else if (Array.isArray(content)) {
    content.forEach((node) => contentElem.appendChild(node));
  }
  card.appendChild(contentElem);

  if (footer) {
    const footerElem = document.createElement("div");
    footerElem.className = "card-footer";
    if (typeof footer === "string") {
      footerElem.innerHTML = footer;
    } else if (footer instanceof HTMLElement) {
      footerElem.appendChild(footer);
    } else if (Array.isArray(footer)) {
      footer.forEach((node) => footerElem.appendChild(node));
    }
    card.appendChild(footerElem);
  }

  return card;
}

function createFormGroup(label, inputElement, errorMessage = "") {
  const div = document.createElement("div");
  div.className = "form-group";

  const labelElem = document.createElement("label");
  labelElem.className = "form-label";
  labelElem.textContent = label;
  div.appendChild(labelElem);
  div.appendChild(inputElement);

  if (errorMessage) {
    const errorElem = document.createElement("p");
    errorElem.className = "form-error";
    errorElem.textContent = errorMessage;
    div.appendChild(errorElem);
  }
  return div;
}

function createInput(type, placeholder, name, value = "", className = "") {
  const input = document.createElement("input");
  input.type = type;
  input.placeholder = placeholder;
  input.name = name;
  input.value = value;
  input.className = `form-input ${className}`;
  return input;
}

function createTextarea(placeholder, name, value = "", className = "") {
  const textarea = document.createElement("textarea");
  textarea.placeholder = placeholder;
  textarea.name = name;
  textarea.value = value;
  textarea.className = `form-textarea ${className}`;
  return textarea;
}

function createSelect(name, options, defaultValue = "", className = "") {
  const select = document.createElement("select");
  select.name = name;
  select.className = `form-select ${className}`;

  const defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = "Select a category";
  select.appendChild(defaultOption);

  options.forEach((optionText) => {
    const option = document.createElement("option");
    option.value = optionText;
    option.textContent = optionText;
    if (optionText === defaultValue) {
      option.selected = true;
    }
    select.appendChild(option);
  });
  return select;
}

function createBadge(text, variant = "secondary", className = "") {
  const span = document.createElement("span");
  span.className = `badge badge-${variant} ${className}`;
  span.textContent = text;
  return span;
}

function createSkeleton(width = "100%", height = "1rem", className = "") {
  const div = document.createElement("div");
  div.className = `skeleton ${className}`;
  div.style.width = width;
  div.style.height = height;
  return div;
}

function createAvatar(src, alt, fallbackText, className = "") {
  const div = document.createElement("div");
  div.className = `avatar ${className}`; // Needs specific CSS for avatar shape

  if (src) {
    const img = document.createElement("img");
    img.src = src;
    img.alt = alt;
    img.className = "avatar-image"; // Needs specific CSS
    div.appendChild(img);
  } else if (fallbackText) {
    const span = document.createElement("span");
    span.className = "avatar-fallback"; // Needs specific CSS
    span.textContent = fallbackText;
    div.appendChild(span);
  }
  return div;
}

function createTabs(tabsData, defaultValue, onTabChange) {
  const container = document.createElement("div");
  container.className = "tabs-container"; // Custom class for overall tabs

  const tabsList = document.createElement("div");
  tabsList.className = "tabs-list";
  container.appendChild(tabsList);

  const tabsContentContainer = document.createElement("div");
  tabsContentContainer.className = "tabs-content-container"; // Custom class for content
  container.appendChild(tabsContentContainer);

  let activeTabValue = defaultValue;

  const renderTabs = () => {
    tabsList.innerHTML = "";
    tabsContentContainer.innerHTML = "";

    tabsData.forEach((tab) => {
      const trigger = document.createElement("button");
      trigger.className = `tabs-trigger ${
        tab.value === activeTabValue ? "active" : ""
      }`;
      trigger.textContent = tab.label;
      trigger.addEventListener("click", () => {
        activeTabValue = tab.value;
        onTabChange(tab.value); // Notify parent of tab change
        renderTabs(); // Re-render to update active state
      });
      tabsList.appendChild(trigger);

      const contentDiv = document.createElement("div");
      contentDiv.className = `tabs-content ${
        tab.value === activeTabValue ? "active" : "hidden"
      }`; // Use 'active' class for styling
      if (typeof tab.content === "string") {
        contentDiv.innerHTML = tab.content;
      } else if (tab.content instanceof HTMLElement) {
        contentDiv.appendChild(tab.content);
      } else if (Array.isArray(tab.content)) {
        tab.content.forEach((node) => contentDiv.appendChild(node));
      }
      tabsContentContainer.appendChild(contentDiv);
    });
  };

  renderTabs(); // Initial render

  return {
    element: container,
    setActiveTab: (value) => {
      activeTabValue = value;
      renderTabs();
    },
  };
}

// Simple dropdown menu for user profile in header
function createDropdownMenu(triggerElement, items) {
  const dropdownContainer = document.createElement("div");
  dropdownContainer.className = "dropdown-menu-container relative";

  // Ensure triggerElement is a DOM node or convert it
  let finalTriggerElement = triggerElement;
  if (typeof triggerElement === "string") {
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = triggerElement;
    finalTriggerElement = tempDiv.firstElementChild;
  }

  if (finalTriggerElement) {
    dropdownContainer.appendChild(finalTriggerElement);
  } else {
    console.error("Dropdown trigger element is invalid.");
    return;
  }

  const dropdownContent = document.createElement("div");
  dropdownContent.className = "dropdown-menu-content";
  dropdownContent.style.display = "none"; // Hidden by default
  dropdownContainer.appendChild(dropdownContent);

  items.forEach((item) => {
    // Handle special label items vs. clickable items
    if (
      item.className &&
      (item.className.includes("font-normal") ||
        item.className.includes("text-xs"))
    ) {
      const labelItem = document.createElement("div");
      labelItem.className = `dropdown-menu-item dropdown-menu-label ${
        item.className || ""
      }`;
      labelItem.textContent = item.label;
      dropdownContent.appendChild(labelItem);
    } else {
      const menuItem = document.createElement("div");
      menuItem.className = "dropdown-menu-item";
      menuItem.textContent = item.label;
      if (item.onClick) {
        menuItem.addEventListener("click", item.onClick);
      }
      dropdownContent.appendChild(menuItem);
    }
  });

  finalTriggerElement.addEventListener("click", (event) => {
    event.stopPropagation(); // Prevent document click from closing immediately
    dropdownContent.style.display =
      dropdownContent.style.display === "none" ? "block" : "none";
  });

  document.addEventListener("click", () => {
    dropdownContent.style.display = "none";
  });

  return dropdownContainer;
}

// Helper to remove 'hidden' class from one element and add to others
function manageVisibility(elements, activeElement) {
  elements.forEach((el) => {
    if (el === activeElement) {
      el.classList.remove("hidden");
    } else {
      el.classList.add("hidden");
    }
  });
}

/* Shared UI helpers */
