import {
  listContacts,
  getContactById,
  removeContact as removeContactService,
  addContact,
  updateContact as updateContactService,
  updateStatusContact,
} from "../services/contactsServices.js";
import {
  createContactSchema,
  updateContactSchema,
} from "../schemas/contactsSchemas.js";

async function getAllContacts(req, res) {
  const contacts = await listContacts();
  return res.status(200).json(contacts);
}

async function getOneContact(req, res) {
  const { id } = req.params;
  const contact = await getContactById(id);
  if (!contact) {
    return res.status(404).json({ message: "Not found" });
  }
  return res.status(200).json(contact);
}

async function removeContact(req, res) {
  const { id } = req.params;
  const removed = await removeContactService(id);
  if (!removed) {
    return res.status(404).json({ message: "Not found" });
  }
  return res.status(200).json(removed);
}

async function createContact(req, res) {
  const { error, value } = createContactSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ message: error.message });
  }
  const { name, email, phone } = value;
  const newContact = await addContact(name, email, phone);
  return res.status(201).json(newContact);
}

async function updateContact(req, res) {
  if (!req.body || Object.keys(req.body).length === 0) {
    return res
      .status(400)
      .json({ message: "Body must have at least one field" });
  }

  const { error, value } = updateContactSchema.validate(req.body);
  if (error) {
    return res.status(400).json({ message: error.message });
  }

  const { id } = req.params;
  const updated = await updateContactService(id, value);
  if (!updated) {
    return res.status(404).json({ message: "Not found" });
  }
  return res.status(200).json(updated);
}

// Новий контролер для оновлення favorite
async function updateFavorite(req, res) {
  if (!req.body || typeof req.body.favorite === "undefined") {
    return res.status(400).json({ message: "Missing field favorite" });
  }
  const { contactId } = req.params;
  const updated = await updateStatusContact(contactId, req.body);
  if (!updated) {
    return res.status(404).json({ message: "Not found" });
  }
  return res.status(200).json(updated);
}

export {
  getAllContacts,
  getOneContact,
  removeContact,
  createContact,
  updateContact,
  updateFavorite,
};
