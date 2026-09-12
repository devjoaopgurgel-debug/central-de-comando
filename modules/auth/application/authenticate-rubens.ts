import {
  RUBENS_USERNAME,
  type AuthGateway,
  type AuthenticationResult,
} from "@/modules/auth/domain/auth";

type AuthenticateRubensInput = {
  email: string;
  gateway: AuthGateway;
  password: string;
  username: string;
};

export async function authenticateRubens({
  email,
  gateway,
  password,
  username,
}: AuthenticateRubensInput): Promise<AuthenticationResult> {
  if (username.trim().toLocaleLowerCase("pt-BR") !== "rubens") {
    return { status: "invalid_credentials" };
  }

  try {
    const result = await gateway.signInWithPassword({ email, password });

    if (result.success) {
      return { status: "authenticated" };
    }

    return { status: result.reason };
  } catch {
    return { status: "service_error" };
  }
}

export function isRubensUsername(username: string): boolean {
  return (
    username.trim().toLocaleLowerCase("pt-BR") ===
    RUBENS_USERNAME.toLocaleLowerCase("pt-BR")
  );
}
