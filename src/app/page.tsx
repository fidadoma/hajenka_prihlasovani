import Link from 'next/link'

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gradient-to-br from-forest-50 to-forest-100">
      <div className="max-w-5xl w-full text-center">
        <h1 className="text-6xl font-bold text-forest-800 mb-8">
          Lesní školka
        </h1>
        <p className="text-xl text-forest-600 mb-12">
          Systém pro správu docházky, omlouvání a náhrad
        </p>

        <div className="flex gap-4 justify-center">
          <Link
            href="/login"
            className="px-8 py-4 bg-forest-600 text-white rounded-lg hover:bg-forest-700 transition-colors text-lg font-semibold"
          >
            Přihlásit se
          </Link>
        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-xl font-semibold text-forest-700 mb-3">Pro rodiče</h3>
            <p className="text-gray-600">
              Omlouvejte děti online, získávejte náhrady a sledujte docházku.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-xl font-semibold text-forest-700 mb-3">Pro učitele</h3>
            <p className="text-gray-600">
              Evidujte docházku snadno a přehledně přímo v systému.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-xl font-semibold text-forest-700 mb-3">Pro vedení</h3>
            <p className="text-gray-600">
              Spravujte školku efektivně s kompletním přehledem.
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}