import { type PostSESSendEmailUseCase } from 'src/modules/integrations/aws/ses/post-ses-send-email/post-ses-send-email.use-case';

export interface SendStaffOsaccessAccountCredentialsParams {
  to: string;
  name: string;
  password: string;
  isPasswordReset?: boolean;
}

export async function sendStaffOsaccessAccountCredentialsEmail(
  postSESSendEmailUseCase: PostSESSendEmailUseCase,
  params: SendStaffOsaccessAccountCredentialsParams,
): Promise<void> {
  const { to, name, password, isPasswordReset = false } = params;
  const displayName = name?.trim() || to;

  const subject = isPasswordReset
    ? 'OSAccess — Restablecimiento de contraseña'
    : 'OSAccess — Credenciales de tu cuenta';

  const intro = isPasswordReset
    ? 'Se ha generado una nueva contraseña para tu cuenta OSAccess.'
    : 'Se ha creado tu cuenta OSAccess. Utiliza las siguientes credenciales para iniciar sesión.';

  const content = `
    <p>Hola ${escapeHtml(displayName)},</p>
    <p>${intro}</p>
    <p><strong>Correo:</strong> ${escapeHtml(to)}<br/>
    <strong>Contraseña:</strong> ${escapeHtml(password)}</p>
    <p>Por seguridad, te recomendamos cambiar la contraseña después del primer acceso.</p>
    <p>— OSAccess</p>
  `.trim();

  await postSESSendEmailUseCase.execute({ to, subject, content });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
