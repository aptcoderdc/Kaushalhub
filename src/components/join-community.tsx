import { createContext, useContext, useState, type MouseEvent, type ReactNode } from "react";
import { CommunityForm } from "@/components/ApplyForm";
import { FormDialog, isPlainClick } from "@/components/form-dialog";

/**
 * "Join the Community" popup. One dialog for the whole site, opened by any /community link
 * that uses useJoinCommunityClick. Links still point at /community, so they work without
 * JavaScript, when opened in a new tab, and for search engines; a plain click opens the popup.
 */
const JoinCommunityContext = createContext<(() => void) | null>(null);

export function JoinCommunityProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  // A fresh form each time the popup opens, so a finished submission doesn't linger.
  const [session, setSession] = useState(0);
  const show = () => {
    setSession((value) => value + 1);
    setOpen(true);
  };

  return (
    <JoinCommunityContext.Provider value={show}>
      {children}
      <FormDialog
        open={open}
        onOpenChange={setOpen}
        eyebrow="The Kaushal Hub Community"
        title="Join the Community"
        description="Connect with people who are learning, building and sharing expertise, and hear about resources, learning initiatives and ways to participate."
      >
        <CommunityForm key={session} onDone={() => setOpen(false)} />
      </FormDialog>
    </JoinCommunityContext.Provider>
  );
}

/** Click handler for a /community link: opens the popup for a plain click, otherwise leaves the link alone. */
export function useJoinCommunityClick() {
  const open = useContext(JoinCommunityContext);
  return (event: MouseEvent<HTMLElement>) => {
    if (!open || !isPlainClick(event)) return;
    event.preventDefault();
    open();
  };
}
