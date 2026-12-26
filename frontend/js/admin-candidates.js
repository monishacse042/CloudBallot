import { page, api, view, esc, toast, input, select, onSubmit, param, results } from "./main.js";
import { list } from "./crud.js";
page("admin", () => list("candidates"));
