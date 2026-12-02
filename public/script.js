
/*
 * File: script.js
 * Description: Controls the Pet Shop Manager webpage.
 * Handles loading, adding, editing and deleting pets.
 * Name: Sam Shaw
 * Date: 02/12/2026
 */

// Get the form and webpage elements that will be used.
const form = document.getElementById('pet-form');
const tableBody = document.getElementById('pet-table-body');
const message = document.getElementById('message');
const saveButton = document.getElementById('save-button');
const cancelButton = document.getElementById('cancel-button');

// Store the ID of the pet currently being edited.
let editingId = null;

/**
 * Loads all pets from the server and displays them in the table.
 * @returns {Promise<void>} A promise that completes when the pets are displayed.
 */
async function loadPets() {
  // Request all pets from the server.
  const response = await fetch('/api/pets');
  const pets = await response.json();

  // Clear the existing table rows before displaying the pets.
  tableBody.innerHTML = '';

  // Create a table row for each pet.
  pets.forEach((pet) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${pet.name}</td>
      <td>${pet.species}</td>
      <td>${pet.age}</td>
      <td>£${Number(pet.price).toFixed(2)}</td>
      <td>${pet.available ? 'Yes' : 'Sold'}</td>
      <td>
        <button onclick="editPet(${pet.id})">Edit</button>
        <button onclick="deletePet(${pet.id})">Delete</button>
      </td>`;
    // Add the new row to the pets table.
    tableBody.appendChild(row);
  });
}

/**
 * Adds a new pet or updates an existing pet using the form details.
 * @param {Event} event - The form submission event.
 * @returns {Promise<void>} A promise that completes when the pet is saved.
 */
async function savePet(event) {
  // Stop the form from refreshing the webpage.
  event.preventDefault();

  // Collect the pet details entered into the form.
  const pet = {
    name: document.getElementById('name').value,
    species: document.getElementById('species').value,
    age: Number(document.getElementById('age').value),
    price: Number(document.getElementById('price').value),
    available: document.getElementById('available').checked
  };

  // Choose the correct URL and method depending on whether a pet is being added or edited.
  const url = editingId === null ? '/api/pets' : `/api/pets/${editingId}`;
  const method = editingId === null ? 'POST' : 'PUT';

  // Send the pet details to the server.
  const response = await fetch(url, {
    method: method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(pet)
  });
  const result = await response.json();

  // Display an error if the server could not save the pet.
  if (!response.ok) {
    message.textContent = result.error;
    return;
  }

  // Display a success message and refresh the pet list.
  message.textContent = editingId === null ? 'Pet added' : 'Pet updated';
  resetForm();
  loadPets();
}

/**
 * Finds a pet by its ID and fills the form with its details.
 * @param {number} id - The ID of the pet to edit.
 * @returns {Promise<void>} A promise that completes when the form is filled.
 */
async function editPet(id) {
  // Request the selected pet from the server.
  const response = await fetch(`/api/pets/${id}`);
  const pet = await response.json();

  // Put the pet's existing details into the form fields.
  document.getElementById('name').value = pet.name;
  document.getElementById('species').value = pet.species;
  document.getElementById('age').value = pet.age;
  document.getElementById('price').value = pet.price;
  document.getElementById('available').checked = pet.available === 1;

  // Remember which pet is being edited.
  editingId = id;

  // Change the buttons to show that the form is in edit mode.
  saveButton.textContent = 'Update pet';
  cancelButton.hidden = false;
}

/**
 * Deletes a pet after the user confirms the action.
 * @param {number} id - The ID of the pet to delete.
 * @returns {Promise<void>} A promise that completes when the deletion is requested.
 */
async function deletePet(id) {
  // Ask the user to confirm before deleting the pet.
  if (!confirm('Delete this pet?')) return;

  // Send a DELETE request to remove the selected pet.
  await fetch(`/api/pets/${id}`, { method: 'DELETE' });

  // Display a message and refresh the pet list.
  message.textContent = 'Pet deleted';
  loadPets();
}

/**
 * Clears the form and returns it to add-pet mode.
 * @returns {void} Does not return a value.
 */
function resetForm() {
  // Clear all the form fields.
  form.reset();

  // Stop editing the previously selected pet.
  editingId = null;

  // Restore the original button text and hide the cancel button.
  saveButton.textContent = 'Add pet';
  cancelButton.hidden = true;
}

// Run savePet whenever the form is submitted.
form.addEventListener('submit', savePet);

// Reset the form when the cancel button is clicked.
cancelButton.addEventListener('click', resetForm);

// Load the pets as soon as the webpage opens.
loadPets();