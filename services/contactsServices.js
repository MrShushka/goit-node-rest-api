import * as fs from "fs/promises";
import path from "path";
import { nanoid } from "nanoid";

// Абсолютний шлях до поточного каталогу
const __dirname = path.resolve();

const contactsPath = path.join(__dirname, "db/contacts.json");

async function listContacts() {
  try {
    const data = await fs.readFile(contactsPath, "utf-8");
    return JSON.parse(data); // Повертає масив контактів
  } catch (error) {
    // Якщо файл не існує або пошкоджений, повертаємо порожній масив
    if (error.code === "ENOENT") {
      return [];
    }
    throw error;
  }
}

async function getContactById(contactId) {
  const contacts = await listContacts();
  const contact = contacts.find((c) => c.id === contactId);
  return contact || null; // Повертає об'єкт контакту або null
}

async function removeContact(contactId) {
  const contacts = await listContacts();
  const index = contacts.findIndex((c) => c.id === contactId);

  if (index === -1) {
    return null; // Повертає null, якщо контакт не знайдений
  }

  const [removedContact] = contacts.splice(index, 1);

  // Перезаписуємо файл без видаленого контакту
  await fs.writeFile(contactsPath, JSON.stringify(contacts, null, 2));

  return removedContact; // Повертає об'єкт видаленого контакту
}

async function addContact(name, email, phone) {
  const contacts = await listContacts();

  // Генеруємо унікальний ID
  const newContact = {
    id: nanoid(),
    name,
    email,
    phone,
  };

  contacts.push(newContact);

  // Перезаписуємо файл з новим контактом
  await fs.writeFile(contactsPath, JSON.stringify(contacts, null, 2));

  return newContact; // Повертає об'єкт доданого контакту
}

// Додаю функцію оновлення контакту
async function updateContact(contactId, data) {
  const contacts = await listContacts();
  const index = contacts.findIndex((c) => c.id === contactId);

  if (index === -1) {
    return null;
  }

  // Оновлюємо тільки передані поля
  const updatedContact = {
    ...contacts[index],
    ...data,
    id: contacts[index].id, // гарантовано зберігаємо id
  };

  contacts[index] = updatedContact;

  await fs.writeFile(contactsPath, JSON.stringify(contacts, null, 2));

  return updatedContact;
}

// Експорт функцій
export {
  listContacts,
  getContactById,
  removeContact,
  addContact,
  updateContact,
};
