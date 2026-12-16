

/* ==================================
   CHEER-BEWA - VERSION 3.4
   Main JavaScript
================================== */

document.addEventListener("DOMContentLoaded", function () {

  // ==================================
  // MOBILE NAVIGATION
  // ==================================

  const menuToggle = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");

  function closeMenu() {
    if (!menuToggle || !mainNav) return;

    mainNav.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
  }

  if (menuToggle && mainNav) {

    menuToggle.addEventListener("click", function (event) {
      event.stopPropagation();

      const isOpen = mainNav.classList.toggle("active");

      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation menu" : "Open navigation menu"
      );
    });

    mainNav.addEventListener("click", function (event) {
      event.stopPropagation();
    });

    document.addEventListener("click", closeMenu);

    mainNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeMenu();
      }
    });
  }


  // ==================================
  // MARKETPLACE ELEMENTS
  // ==================================

  const searchForm = document.getElementById("searchForm");
  const searchInput = document.getElementById("marketSearch");
  const searchMessage = document.getElementById("searchMessage");
  const emptySearch = document.getElementById("emptySearch");

  const businessGrid = document.getElementById("businessGrid");
  const businessEmptyState =
    document.getElementById("businessEmptyState");


  // ==================================
  // DYNAMIC SEARCHABLE CARDS
  // ==================================

  function getSearchableCards() {
    return document.querySelectorAll(".searchable-card");
  }


  // ==================================
  // BUSINESS DIRECTORY EMPTY STATE
  // ==================================

  function updateBusinessEmptyState() {

    if (!businessGrid || !businessEmptyState) return;

    const businessCards = businessGrid.querySelectorAll(
      ".searchable-card"
    );

    const hasBusinesses = businessCards.length > 0;

    businessEmptyState.hidden = hasBusinesses;
  }


  // ==================================
  // MARKETPLACE SEARCH FUNCTION
  // ==================================

  function runSearch() {

    if (!searchInput) return {
      visibleCount: 0,
      productMatch: false,
      serviceMatch: false,
      businessMatch: false,
      matchedSections: new Set()
    };

    const query = searchInput.value.trim().toLowerCase();

    let visibleCount = 0;

    let productMatch = false;
    let serviceMatch = false;
    let businessMatch = false;

    const matchedSections = new Set();

    getSearchableCards().forEach(function (card) {

      const searchWords = (
        card.textContent + " " + (card.dataset.search || "")
      ).toLowerCase();

      const matches =
        query === "" || searchWords.includes(query);

      card.hidden = !matches;

      if (!matches || query === "") return;

      visibleCount++;

      // Find the marketplace section
      let section = card.closest(
        "#products, #services, #businesses, #featured-products, #featured-services"
      );

      // Identify quick category destinations
      if (!section && card.matches("a[href]")) {

        const destination = card.getAttribute("href");

        if (destination && destination.startsWith("#")) {
          section = document.getElementById(
            destination.substring(1)
          );
        }
      }

      if (section) {

        matchedSections.add(section);

        const sectionId = section.id.toLowerCase();

        if (sectionId.includes("product")) {
          productMatch = true;
        }

        if (sectionId.includes("service")) {
          serviceMatch = true;
        }

        if (sectionId.includes("business")) {
          businessMatch = true;
        }
      }

    });


    // ==================================
    // SEARCH FEEDBACK
    // ==================================

    if (searchMessage && emptySearch) {

      if (query === "") {

        searchMessage.textContent =
          "Explore products and services across different categories.";

        searchMessage.className = "search-hint";

        emptySearch.hidden = true;

      } else if (visibleCount > 0) {

        searchMessage.textContent =
          visibleCount === 1
            ? "1 matching result found."
            : visibleCount + " matching results found.";

        searchMessage.className =
          "search-hint search-success";

        emptySearch.hidden = true;

      } else {

        searchMessage.textContent =
          "No matching results found.";

        searchMessage.className =
          "search-hint search-error";

        emptySearch.hidden = false;
      }
    }


    return {
      visibleCount,
      productMatch,
      serviceMatch,
      businessMatch,
      matchedSections
    };

  }


  // ==================================
  // SEARCH FORM EVENTS
  // ==================================

  if (
    searchForm &&
    searchInput &&
    searchMessage &&
    emptySearch
  ) {

    // Filter while typing
    searchInput.addEventListener("input", runSearch);

    // Handle search submission
    searchForm.addEventListener("submit", function (event) {

      event.preventDefault();

      const results = runSearch();

      if (results.visibleCount === 0) return;

      let targetSection = null;

      if (
        results.productMatch &&
        !results.serviceMatch &&
        !results.businessMatch
      ) {

        targetSection = document.getElementById("products");

      } else if (
        results.serviceMatch &&
        !results.productMatch &&
        !results.businessMatch
      ) {

        targetSection = document.getElementById("services");

      } else if (
        results.businessMatch &&
        !results.productMatch &&
        !results.serviceMatch
      ) {

        targetSection = document.getElementById("businesses");

      } else {

        // Mixed search results
        targetSection = document.getElementById("categories");

      }

      // Fallback destination
      if (!targetSection) {

        targetSection =
          Array.from(results.matchedSections)[0] ||
          document.getElementById("categories");

      }

      if (targetSection) {

        targetSection.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });

      }

    });

  }


  // ==================================
  // INITIALIZATION
  // ==================================

  updateBusinessEmptyState();

  // Dynamic copyright year
  const yearElement = document.getElementById("currentYear");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }

  console.log("CHEER-BEWA Version 3.4 loaded.");

});

/* =========================================
   CHEER-BEWA VERSION 4.0
   SELLER DASHBOARD FUNCTIONALITY
========================================= */

document.addEventListener("DOMContentLoaded", function () {

  "use strict";

  // ======================================
  // STORAGE
  // ======================================

  const STORAGE_KEY = "cheerBewaListings";

  const productForm = document.getElementById("productForm");
  const serviceForm = document.getElementById("serviceForm");

  const myListings = document.getElementById("myListings");

  let listings = [];

  function loadListings() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];

      listings = Array.isArray(parsed) ? parsed : [];

    } catch (error) {
      console.error("Unable to load listings:", error);
      listings = [];
    }
  }

  function saveListings() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(listings)
      );

      return true;

    } catch (error) {
      console.error("Unable to save listings:", error);
      return false;
    }
  }

  

  // ======================================
  // DASHBOARD TABS
  // ======================================

  const dashboardTabs = document.querySelectorAll(
    "[data-dashboard-tab]"
  );

  const dashboardPanels = document.querySelectorAll(
    "[data-dashboard-panel]"
  );

  function openDashboardTab(tabName) {

    dashboardTabs.forEach(function (tab) {
      const isActive =
        tab.dataset.dashboardTab === tabName;

      tab.classList.toggle("active", isActive);
      tab.setAttribute("aria-pressed", String(isActive));
    });

    dashboardPanels.forEach(function (panel) {
      panel.hidden =
        panel.dataset.dashboardPanel !== tabName;
    });

    if (tabName === "listings") {
      renderMyListings();
    }
  }

  dashboardTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      openDashboardTab(tab.dataset.dashboardTab);
    });
  });


  // ======================================
  // FORM HELPERS
  // ======================================

  function getValue(id) {

    const element = document.getElementById(id);

    return element ? element.value.trim() : "";

  }

  function validateImage(id) {

    const input = document.getElementById(id);

    if (!input || !input.files.length) {
      return {
        valid: true,
        name: ""
      };
    }

    const file = input.files[0];

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(file.type)) {
      return {
        valid: false,
        message: "Please choose a JPG, PNG or WebP image."
      };
    }

    if (file.size > 2 * 1024 * 1024) {
      return {
        valid: false,
        message: "Image must not exceed 2 MB."
      };
    }

    return {
      valid: true,
      name: file.name
    };
  }

  function showMessage(id, message, success) {

    const element = document.getElementById(id);

    if (!element) return;

    element.textContent = message;

    element.style.color = success
      ? "#15803D"
      : "#B91C1C";
  }

  function createListingId() {

    return Date.now().toString() +
      Math.random().toString(36).slice(2, 7);

  }



  // ======================================
  // ADD / EDIT PRODUCT
  // ======================================

  if (productForm) {

    productForm.addEventListener("submit", function (event) {

      event.preventDefault();

      const image = validateImage("productImage");

      if (!image.valid) {
        showMessage(
          "productFormMessage",
          image.message,
          false
        );
        return;
      }

      const existingIndex = listings.findIndex(function (item) {
        return item.id === editingListingId &&
          item.type === "Product";
      });

      const oldListing = existingIndex !== -1
        ? { ...listings[existingIndex] }
        : null;

      const listing = {

        id: editingListingId || createListingId(),

        type: "Product",

        name: getValue("productName"),

        category: getValue("productCategory"),

        description: getValue("productDescription"),

        price: getValue("productPrice"),

        location: getValue("productLocation"),

        contact: getValue("productContact"),

        imageName: image.name ||
          (oldListing ? oldListing.imageName : ""),

        availability: getValue("productAvailability"),

        status: "Pending",

        rejectionReason: "",

        createdAt: new Date().toISOString()

      };

      if (existingIndex !== -1) {
        listings[existingIndex] = listing;
      } else {
        listings.push(listing);
      }

      if (!saveListings()) {

        if (existingIndex !== -1) {
          listings[existingIndex] = oldListing;
        } else {
          listings.pop();
        }

        showMessage(
          "productFormMessage",
          "Could not save listing. Please check browser storage.",
          false
        );

        return;
      }

      editingListingId = null;

      productForm.reset();

      showMessage(
        "productFormMessage",
        existingIndex !== -1
          ? "Product updated successfully. Status: Pending."
          : "Product saved successfully. Status: Pending.",
        true
      );

      updateDashboardCounts();
      renderMyListings();
      renderPublicListings();

    });

  }



  // ======================================
  // ADD / EDIT SERVICE
  // ======================================

  if (serviceForm) {

    serviceForm.addEventListener("submit", function (event) {

      event.preventDefault();

      const pricingType = getValue("servicePricingType");
      const servicePrice = getValue("servicePrice");

      if (
        (pricingType === "Fixed" ||
         pricingType === "Hourly") &&
        servicePrice === ""
      ) {

        showMessage(
          "serviceFormMessage",
          "Please enter a price for Fixed or Hourly pricing.",
          false
        );

        return;
      }

      const image = validateImage("serviceImage");

      if (!image.valid) {

        showMessage(
          "serviceFormMessage",
          image.message,
          false
        );

        return;
      }

      const existingIndex = listings.findIndex(function (item) {
        return item.id === editingListingId &&
          item.type === "Service";
      });

      const oldListing = existingIndex !== -1
        ? { ...listings[existingIndex] }
        : null;

      const listing = {

        id: editingListingId || createListingId(),

        type: "Service",

        name: getValue("serviceName"),

        category: getValue("serviceCategory"),

        description: getValue("serviceDescription"),

        pricingType: pricingType,

        price: servicePrice,

        location: getValue("serviceLocation"),

        coverage: getValue("serviceCoverage"),

        contact: getValue("serviceContact"),

        imageName: image.name ||
          (oldListing ? oldListing.imageName : ""),

        availability: getValue("serviceAvailability"),

        status: "Pending",

        rejectionReason: "",

        createdAt: new Date().toISOString()

      };

      if (existingIndex !== -1) {
        listings[existingIndex] = listing;
      } else {
        listings.push(listing);
      }

      if (!saveListings()) {

        if (existingIndex !== -1) {
          listings[existingIndex] = oldListing;
        } else {
          listings.pop();
        }

        showMessage(
          "serviceFormMessage",
          "Could not save listing. Please check browser storage.",
          false
        );

        return;
      }

      editingListingId = null;

      serviceForm.reset();

      showMessage(
        "serviceFormMessage",
        existingIndex !== -1
          ? "Service updated successfully. Status: Pending."
          : "Service saved successfully. Status: Pending.",
        true
      );

      updateDashboardCounts();
      renderMyListings();
      renderPublicListings();

    });

  }



  // ======================================
  // DASHBOARD COUNTS
  // ======================================

  function updateDashboardCounts() {

    const total = listings.length;

    const pending = listings.filter(function (item) {
      return item.status === "Pending";
    }).length;

    const approved = listings.filter(function (item) {
      return item.status === "Approved";
    }).length;

    const rejected = listings.filter(function (item) {
      return item.status === "Rejected";
    }).length;

    document.getElementById("totalListings").textContent = total;

    document.getElementById("pendingListings").textContent = pending;

    document.getElementById("approvedListings").textContent = approved;

    document.getElementById("rejectedListings").textContent = rejected;
  }


  // ======================================
  // MY LISTINGS — VERSION 4.1
  // ======================================

  let editingListingId = null;

  function renderMyListings() {

    if (!myListings) return;

    myListings.replaceChildren();

    if (listings.length === 0) {

      const empty = document.createElement("div");
      empty.className = "empty-state";

      const heading = document.createElement("h3");
      heading.textContent = "No Listings Yet";

      const message = document.createElement("p");
      message.textContent =
        "Your submitted product and service listings will appear here.";

      empty.append(heading, message);
      myListings.appendChild(empty);

      return;
    }

    listings.slice().reverse().forEach(function (item) {

      const card = document.createElement("article");
      card.className = "my-listing-card";

      const heading = document.createElement("h4");
      heading.textContent = item.name;

      const type = document.createElement("p");
      type.textContent = "Type: " + item.type;

      const category = document.createElement("p");
      category.textContent = "Category: " + item.category;

      const location = document.createElement("p");
      location.textContent = "Location: " + item.location;

      const status = document.createElement("span");
      status.className =
        "listing-status " + item.status.toLowerCase();
      status.textContent = item.status;

      card.append(
        heading,
        type,
        category,
        location,
        status
      );

      if (item.rejectionReason) {

        const reason = document.createElement("p");
        reason.textContent =
          "Reason: " + item.rejectionReason;

        card.appendChild(reason);
      }


      // RESUBMIT BUTTON
      if (item.status === "Rejected") {

        const resubmitButton = document.createElement("button");
        resubmitButton.type = "button";
        resubmitButton.className = "listing-resubmit-button";
        resubmitButton.textContent = "Resubmit";

        resubmitButton.addEventListener("click", function () {
          resubmitListing(item.id);
        });

        card.appendChild(resubmitButton);
      }

      
      // EDIT BUTTON
      const editButton = document.createElement("button");
      editButton.type = "button";
      editButton.className = "listing-edit-button";
      editButton.textContent = "Edit";

      editButton.addEventListener("click", function () {
        startEditListing(item.id);
      });

      // DELETE BUTTON
      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "listing-delete-button";
      deleteButton.textContent = "Delete";

      deleteButton.addEventListener("click", function () {
        deleteListing(item.id);
      });

      const actions = document.createElement("div");
      actions.className = "listing-actions";

      actions.append(editButton, deleteButton);
      card.appendChild(actions);

      myListings.appendChild(card);

    });

  }

  // ======================================
  // EDIT LISTING
  // ======================================

  function startEditListing(listingId) {

    const item = listings.find(function (listing) {
      return listing.id === listingId;
    });

    if (!item) return;
if (!productForm || !serviceForm) return;
    editingListingId = item.id;
console.log("EDITING LISTING ID:", editingListingId);
    if (item.type === "Product") {

      productForm.reset();

      getValue("productName");
      document.getElementById("productName").value = item.name;
      document.getElementById("productCategory").value = item.category;
      document.getElementById("productDescription").value = item.description;
      document.getElementById("productPrice").value = item.price;
      document.getElementById("productLocation").value = item.location;
      document.getElementById("productContact").value = item.contact;
      document.getElementById("productAvailability").value = item.availability;

      openDashboardTab("product");

    } else if (item.type === "Service") {

      serviceForm.reset();

      document.getElementById("serviceName").value = item.name;
      document.getElementById("serviceCategory").value = item.category;
      document.getElementById("serviceDescription").value = item.description;
      document.getElementById("servicePricingType").value = item.pricingType;
      document.getElementById("servicePrice").value = item.price;
      document.getElementById("serviceLocation").value = item.location;
      document.getElementById("serviceCoverage").value = item.coverage;
      document.getElementById("serviceContact").value = item.contact;
      document.getElementById("serviceAvailability").value = item.availability;

      openDashboardTab("service");
    }

    showMessage(
      item.type === "Product" ? "productFormMessage" : "serviceFormMessage",
      "Editing listing: " + item.name,
      true
    );

  }

  
  // ======================================
  // RESUBMIT REJECTED LISTING
  // ======================================

  function resubmitListing(listingId) {

    const item = listings.find(function (listing) {
      return listing.id === listingId;
    });

    if (!item || item.status !== "Rejected") return;

    const confirmed = confirm(
      "Are you sure you want to resubmit " + item.name + "?"
    );

    if (!confirmed) return;

    const previousListings = listings.slice();

    item.status = "Pending";
    item.rejectionReason = "";

    try {

      const saved = saveListings();

      if (!saved) {
        listings = previousListings;
        alert("Could not resubmit listing. Please try again.");
        return;
      }

      updateDashboardCounts();
      renderMyListings();
      renderPublicListings();

      alert("Listing resubmitted successfully. Status: Pending.");

    } catch (error) {

      listings = previousListings;
      alert("Could not resubmit listing. Please try again.");

    }

  }

 
  // ======================================
  // DELETE LISTING
  // ======================================

  function deleteListing(listingId) {

    const item = listings.find(function (listing) {
      return listing.id === listingId;
    });

    if (!item) return;

    const confirmed = confirm(
      "Are you sure you want to delete " + item.name + "?"
    );

    if (!confirmed) return;

    const previousListings = listings.slice();

    listings = listings.filter(function (listing) {
      return listing.id !== listingId;
    });

    try {

      const saved = saveListings();

      if (!saved) {
        listings = previousListings;

        alert("Could not delete listing. Please try again.");
        return;
      }

      if (editingListingId === listingId) {
        editingListingId = null;
      }

      updateDashboardCounts();
      renderMyListings();
      renderPublicListings();

      alert("Listing deleted successfully.");

    } catch (error) {

      listings = previousListings;

      alert("Could not delete listing. Please try again.");

    }

  }


  // ======================================
  // PUBLIC MARKETPLACE LISTINGS
  // APPROVED ITEMS ONLY
  // ======================================

  function createPublicCard(item) {

    const card = document.createElement("article");

    card.className = "product-card searchable-card";

    card.dataset.search =
      [
        item.name,
        item.category,
        item.description,
        item.location
      ].join(" ").toLowerCase();

    const info = document.createElement("div");

    info.className = "product-info";

    const category = document.createElement("span");

    category.className = "product-category";
    category.textContent = item.category;

    const name = document.createElement("h3");

    name.className = "product-name";
    name.textContent = item.name;

    const description = document.createElement("p");

    description.textContent = item.description;

    const location = document.createElement("p");

    location.className = "product-location";
    location.textContent = item.location;

    const contact = document.createElement("p");

    contact.textContent = "Contact: " + item.contact;

    info.append(
      category,
      name,
      description,
      location,
      contact
    );

    if (item.type === "Product") {

      const price = document.createElement("p");

      price.className = "product-price";

      price.textContent =
        Number(item.price).toLocaleString() + " ETB";

      info.appendChild(price);

    } else {

      const pricing = document.createElement("p");

      pricing.textContent =
        item.pricingType === "Negotiable"
          ? "Price: Negotiable"
          : "Price: " + item.price + " ETB (" +
            item.pricingType + ")";

      info.appendChild(pricing);

    }

    card.appendChild(info);

    return card;
  }


  function renderPublicListings() {

    const productGrid = document.getElementById("productGrid");
    const serviceGrid = document.getElementById("serviceGrid");

    const productEmpty = document.getElementById("productEmptyState");
    const serviceEmpty = document.getElementById("serviceEmptyState");

    const approvedProducts = listings.filter(function (item) {
      return item.type === "Product" &&
        item.status === "Approved";
    });

    const approvedServices = listings.filter(function (item) {
      return item.type === "Service" &&
        item.status === "Approved";
    });

    if (productGrid) {

      productGrid.replaceChildren();

      approvedProducts.forEach(function (item) {
        productGrid.appendChild(createPublicCard(item));
      });

    }

    if (serviceGrid) {

      serviceGrid.replaceChildren();

      approvedServices.forEach(function (item) {
        serviceGrid.appendChild(createPublicCard(item));
      });

    }

    if (productEmpty) {
      productEmpty.hidden = approvedProducts.length > 0;
    }

    if (serviceEmpty) {
      serviceEmpty.hidden = approvedServices.length > 0;
    }

  }


  // ======================================
  // INITIALIZE DASHBOARD
  // ======================================

  loadListings();

  updateDashboardCounts();

  renderMyListings();

  renderPublicListings();

  openDashboardTab("product");
  

  console.log("CHEER-BEWA Dashboard Version 4.0 loaded.");

});
