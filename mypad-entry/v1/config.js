// Shared entry: each teacher's public deployment ID selects their own Apps Script.
// OAuth secrets, Picker keys and Drive IDs never belong in this file.
import {resolveEntry} from './routing.js';
export function entryConfig(location){return resolveEntry(location);}
