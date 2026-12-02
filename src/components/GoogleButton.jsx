
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../auth";

export default function GoogleButton({ onSuccess, onError }) {
  const { loginWithGoogle } = useAuth();

  return (
    <GoogleLogin
      locale="pt-BR"
      text="continue_with"
      onSuccess={async ({ credential }) => {
        try {
          const me = await loginWithGoogle(credential);
          onSuccess?.(me);
        } catch (err) {
          onError?.(err.message);
        }
      }}
      onError={() => onError?.("Não foi possível entrar com o Google.")}
    />
  );
}