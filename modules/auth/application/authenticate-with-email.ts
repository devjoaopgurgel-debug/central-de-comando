import type {
  AuthGateway,
  AuthenticationResult,
} from "@/modules/auth/domain/auth";

type AuthenticateWithEmailInput = {
  email: string;
  gateway: AuthGateway;
  password: string;
};

export async function authenticateWithEmail({
  email,
  gateway,
  password,
}: AuthenticateWithEmailInput): Promise<AuthenticationResult> {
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
