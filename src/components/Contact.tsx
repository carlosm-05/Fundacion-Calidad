import { useState, type FormEvent } from "react";
import { CheckCircle2, Facebook, Instagram, Mail, MapPin, Phone, Share2 } from "lucide-react";
import { ActionButton } from "@/components/ui/action-button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { contact } from "@/content/site";
import { sendContactMessage } from "@/lib/server/contact-server";

const socialIcons: Record<string, typeof Instagram> = {
  Instagram,
  Facebook,
};

const fieldClass =
  "w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/70 transition-colors focus:border-secondary focus:outline-none";

type Status = "idle" | "sending" | "success" | "error" | "config";

export function Contact() {
  const [status, setStatus] = useState<Status>("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    setStatus("sending");

    try {
      const result = await sendContactMessage({
        data: {
          nombre: String(formData.get("nombre") ?? ""),
          correo: String(formData.get("correo") ?? ""),
          telefono: String(formData.get("telefono") ?? ""),
          mensaje: String(formData.get("mensaje") ?? ""),
        },
      });

      if (result.ok) {
        setStatus("success");
        form.reset();
      } else {
        setStatus(result.error === "config" ? "config" : "error");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="contacto" className="bg-muted py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Contacto"
            title="Escríbenos"
            description="¿Quieres conocer más sobre nuestras iniciativas o sumarte a ellas? Déjanos tu mensaje y nos pondremos en contacto."
          />
        </Reveal>

        <div className="mt-14 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <Reveal className="rounded-3xl border border-border bg-card p-7 shadow-soft sm:p-9">
            <form onSubmit={handleSubmit} noValidate={false} className="grid gap-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="nombre" className="mb-2 block text-sm font-medium text-primary">
                    Nombre
                  </label>
                  <input
                    id="nombre"
                    name="nombre"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Su nombre completo"
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label htmlFor="correo" className="mb-2 block text-sm font-medium text-primary">
                    Correo electrónico
                  </label>
                  <input
                    id="correo"
                    name="correo"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="nombre@correo.com"
                    className={fieldClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="telefono" className="mb-2 block text-sm font-medium text-primary">
                  Teléfono
                </label>
                <input
                  id="telefono"
                  name="telefono"
                  type="tel"
                  autoComplete="tel"
                  placeholder="Número de contacto"
                  className={fieldClass}
                />
              </div>

              <div>
                <label htmlFor="mensaje" className="mb-2 block text-sm font-medium text-primary">
                  Mensaje
                </label>
                <textarea
                  id="mensaje"
                  name="mensaje"
                  rows={5}
                  required
                  placeholder="Cuéntenos en qué podemos ayudarle"
                  className={`${fieldClass} resize-y`}
                />
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <ActionButton type="submit" disabled={status === "sending"}>
                  {status === "sending" ? "Enviando…" : "Enviar mensaje"}
                </ActionButton>
                <p aria-live="polite" className="text-sm">
                  {status === "error" ? (
                    <span className="text-destructive">
                      No pudimos enviar tu mensaje. Intenta de nuevo o escríbenos por{" "}
                      <a
                        href={contact.whatsapp.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold underline underline-offset-4"
                      >
                        WhatsApp
                      </a>
                      .
                    </span>
                  ) : null}
                  {status === "config" ? (
                    <span className="text-muted-foreground">
                      El envío por correo aún no está configurado en el servidor.
                    </span>
                  ) : null}
                </p>
              </div>
            </form>

            <Dialog
              open={status === "success"}
              onOpenChange={(open) => {
                if (!open) setStatus("idle");
              }}
            >
              <DialogContent className="max-w-md rounded-3xl border-border bg-card sm:rounded-3xl">
                <DialogHeader className="items-center text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-secondary/15">
                    <CheckCircle2 className="h-7 w-7 text-secondary" aria-hidden="true" />
                  </div>
                  <DialogTitle className="mt-2 font-display text-2xl text-primary">
                    ¡Mensaje enviado!
                  </DialogTitle>
                  <DialogDescription className="text-center text-base leading-relaxed">
                    Gracias por escribirnos. Hemos recibido tu mensaje y pronto nos pondremos en
                    contacto.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter className="sm:justify-center">
                  <DialogClose asChild>
                    <ActionButton type="button">Cerrar</ActionButton>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </Reveal>

          <Reveal
            delay={120}
            className="rounded-3xl bg-primary p-7 text-primary-foreground shadow-lift sm:p-9"
          >
            <h3 className="text-xl font-semibold">Datos de contacto</h3>

            <ul className="mt-7 space-y-5 text-sm">
              <li className="flex gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <span>
                  <span className="block font-semibold">Correo oficial</span>
                  <a
                    href={contact.gmail.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-primary-foreground/80 underline decoration-primary-foreground/40 underline-offset-4 transition-colors hover:text-primary-foreground hover:decoration-primary-foreground"
                  >
                    {contact.email}
                  </a>
                </span>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <span>
                  <span className="block font-semibold">Teléfono</span>
                  <span className="text-primary-foreground/80">{contact.phone}</span>
                </span>
              </li>
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <span>
                  <span className="block font-semibold">Dirección</span>
                  <span className="text-primary-foreground/80">{contact.address}</span>
                </span>
              </li>
              <li className="flex gap-3">
                <Share2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <span>
                  <span className="block font-semibold">Redes sociales</span>
                  <span className="mt-2 flex flex-wrap gap-2">
                    {contact.social.map((s) => {
                      const Icon = socialIcons[s.label] ?? Instagram;
                      return (
                        <a
                          key={s.label}
                          href={s.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={s.label}
                          className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/30 px-4 py-2 text-xs font-medium text-primary-foreground/80 transition-colors hover:bg-primary-foreground/15 hover:text-primary-foreground"
                        >
                          <Icon className="h-4 w-4" aria-hidden="true" />
                          {s.label}
                        </a>
                      );
                    })}
                    <a
                      key="gmail"
                      href={contact.gmail.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={contact.gmail.label}
                      className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/30 px-4 py-2 text-xs font-medium text-primary-foreground/80 transition-colors hover:bg-primary-foreground/15 hover:text-primary-foreground"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      {contact.gmail.label}
                    </a>
                  </span>
                </span>
              </li>
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
