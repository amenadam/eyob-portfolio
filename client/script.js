// API configuration
const API_URL = "https://portfolio-9pxl.onrender.com/api/projects";
const PROJECTS_LIMIT = 6; // Number of projects to display by default

// DOM Elements
const projectsContainer = document.getElementById("projects-container");
const projectsLoading = document.getElementById("projects-loading");
const projectsError = document.getElementById("projects-error");
const showAllBtn = document.getElementById("show-all-btn"); // 👈 add this in your HTML

let allProjects = []; // store all fetched projects
let showingAll = false; // track state

// Fetch projects from API
async function fetchProjects() {
  try {
    projectsLoading.style.display = "block";
    projectsError.style.display = "none";

    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error("Failed to fetch projects");
    }

    const data = await response.json();
    allProjects = data.projects;

    // by default show random 6
    displayProjects(getRandomProjects(allProjects, PROJECTS_LIMIT));
  } catch (error) {
    console.error("Error fetching projects:", error);
    projectsError.style.display = "block";
  } finally {
    projectsLoading.style.display = "none";
  }
}

// Get random subset of projects
function getRandomProjects(projects, limit) {
  const shuffled = [...projects].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, limit);
}

// Display projects in the grid
function displayProjects(projects) {
  // Clear the container
  projectsContainer.innerHTML = "";

  // Create project elements
  projects.forEach((project) => {
    const projectElement = document.createElement("div");
    projectElement.className = "project-item";
    projectElement.setAttribute(
      "data-category",
      project.category.toLowerCase().replace(/\s+/g, "-")
    );

    // Use the first image from the project or a placeholder
    const imageUrl =
      project.images && project.images.length > 0
        ? project.images[0]
        : `https://via.placeholder.com/600x400/000000/FFFFFF/?text=${encodeURIComponent(
            project.title
          )}`;

    projectElement.innerHTML = `
      <img src="${imageUrl}" alt="${project.title}">
      <div class="project-overlay">
          <h4 class="project-title">${project.title}</h4>
          <p class="project-category">${project.category}</p>
          <p class="project-desc">${project.description}</p>
          <div class="project-tools">
              ${project.tools.map((tool) => `<span>${tool}</span>`).join("")}
          </div>
          <a href="${project.link}" target="_blank" class="btn">View Project</a>
      </div>
    `;

    projectsContainer.appendChild(projectElement);
  });

  // Reinitialize project filtering
  initProjectFiltering();
}

// Initialize project filtering
function initProjectFiltering() {
  const filterItems = document.querySelectorAll(".projects-filter li");
  const projectItems = document.querySelectorAll(".project-item");

  filterItems.forEach((item) => {
    item.addEventListener("click", () => {
      // Remove active class from all filter items
      filterItems.forEach((li) => li.classList.remove("active"));

      // Add active class to clicked filter item
      item.classList.add("active");

      // Get filter value
      const filterValue = item.getAttribute("data-filter");

      // Show/hide projects based on filter
      projectItems.forEach((project) => {
        if (filterValue === "all") {
          project.style.display = "block";
        } else {
          const category = project.getAttribute("data-category");
          project.style.display = category.includes(filterValue)
            ? "block"
            : "none";
        }
      });
    });
  });
}

// Handle Show All button
if (showAllBtn) {
  showAllBtn.addEventListener("click", () => {
    if (showingAll) {
      // switch back to 6 random
      displayProjects(getRandomProjects(allProjects, PROJECTS_LIMIT));
      showAllBtn.textContent = "Show All";
    } else {
      // show all
      displayProjects(allProjects);
      showAllBtn.textContent = "Show Less";
    }
    showingAll = !showingAll;
  });
}

// Initialize the page
document.addEventListener("DOMContentLoaded", function () {
  fetchProjects();
});
