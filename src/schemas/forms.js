import { z } from "zod";

const disposableDomains = [
  "10minutemail.com",
  "dispostable.com",
  "fakeinbox.com",
  "emailondeck.com",
  "getairmail.com",
  "getnada.com",
  "guerrillamail.com",
  "mailnesia.com",
  "maildrop.cc",
  "mailinator.com",
  "mailinator.net",
  "mintemail.com",
  "mohmal.com",
  "sharklasers.com",
  "tempmail.com",
  "temp-mail.io",
  "temp-mail.org",
  "throwawaymail.com",
  "trashmail.com",
  "yopmail.com",
];

const emailFormat = z.string().trim().toLowerCase().pipe(
  z.email({ error: "Digite um e-mail válido." }),
);

const registrationEmail = emailFormat.refine((email) => {
  const domain = email.split("@").pop();
  return !disposableDomains.some(
    (blocked) => domain === blocked || domain.endsWith(`.${blocked}`),
  );
}, "Use um e-mail permanente.");

export const nameSchema = z.string().transform((name) => name.normalize("NFC").trim().replace(/\s+/g, " "))
  .pipe(z.string().max(50, "O nome pode ter até 50 caracteres."))
  .refine((name) => {
    const words = name.split(/\s+/);
    return words.length >= 2 && words.every((word) => /^[\p{L}]+(?:['’-][\p{L}]+)*$/u.test(word));
  }, "Informe nome e sobrenome usando apenas letras.");

export const passwordRequirements = [
  { key: "length", label: "Pelo menos 8 caracteres", test: (value) => value.length >= 8 },
  { key: "maximum", label: "Até 128 caracteres", test: (value) => value.length > 0 && value.length <= 128 },
  { key: "uppercase", label: "Uma letra maiúscula", test: (value) => /\p{Lu}/u.test(value) },
  { key: "number", label: "Um número", test: (value) => /\p{N}/u.test(value) },
  { key: "symbol", label: "Um símbolo", test: (value) => /[^\p{L}\p{N}\s]/u.test(value) },
];

export const passwordSchema = z.string()
  .min(8, "A senha precisa ter pelo menos 8 caracteres.")
  .max(128, "A senha deve ter no máximo 128 caracteres.")
  .refine((value) => /\p{Lu}/u.test(value), "Inclua uma letra maiúscula.")
  .refine((value) => /\p{N}/u.test(value), "Inclua um número.")
  .refine((value) => /[^\p{L}\p{N}\s]/u.test(value), "Inclua um símbolo.");

export const loginSchema = z.object({
  email: emailFormat,
  password: z.string().min(1, "Informe sua senha."),
});

export const registerSchema = z.object({
  email: registrationEmail,
  password: passwordSchema,
  confirmPassword: z.string(),
}).refine((values) => values.password === values.confirmPassword, {
  path: ["confirmPassword"],
  message: "As senhas não coincidem.",
});

export const studentSchema = z.object({
  nome: nameSchema,
  idade: z.string().trim().regex(/^\d+$/, "Informe uma idade válida.")
    .transform(Number).pipe(z.number().int().min(0, "A idade não pode ser negativa.")),
  email: registrationEmail,
  course_id: z.preprocess(
    (value) => value === "" || value == null ? null : Number(value),
    z.number().int().positive().nullable(),
  ),
});

export const courseSchema = z.object({
  title: z.string().trim().min(1, "Informe o título do curso.").max(100, "O título pode ter até 100 caracteres."),
  description: z.string().trim(),
});
