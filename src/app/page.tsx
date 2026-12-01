import { LogOut } from 'lucide-react';
import { Workspace } from '@/components/workspace';
import { requireSession } from '@/lib/auth-server';

export default async function Home() {
  await requireSession();

  return (
    <main className="private-workspace" id="tool">
      <form className="logout-form" action="/api/auth/logout/" method="post">
        <button className="logout-button" type="submit" aria-label="Çıkış yap" title="Çıkış yap">
          <LogOut size={20} aria-hidden="true" />
        </button>
      </form>
      <section className="workspace-panel" aria-labelledby="upload-heading">
        <header className="workspace-intro">
          <h1 id="upload-heading">Görselinizi sürükleyip bırakın</h1>
          <p>
            JPG, PNG veya WebP dosyalarınızı aşağıdaki alana bırakın ya da “Görsel seç”e tıklayın.
          </p>
        </header>
        <Workspace />
        <p className="workspace-help">
          <strong>Nasıl kullanılır?</strong> Görsellerinizi ekleyin, metaverilerini temizleyin ve
          temizlenmiş kopyalarını indirin. Tüm işlemler tarayıcınızda yapılır; dosyalarınız sunucuya
          gönderilmez.
        </p>
      </section>
    </main>
  );
}
