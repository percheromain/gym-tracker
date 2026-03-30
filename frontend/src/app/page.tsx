import Link from "next/link";
import { ArrowRight, Brain, Activity, History, ChevronRight, Zap, Target } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-neon_bg_darkest text-neon_text_light selection:bg-neon_secondary/30 overflow-hidden font-sans">
      
      {/* Dynamic Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-neon_secondary/20 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute top-[20%] right-[-10%] w-[30%] h-[50%] bg-neon_accent_muted/20 blur-[120px] rounded-full pointer-events-none" />

      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 border-b border-neon_bg_light bg-neon_bg_darkest/70 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 font-extrabold text-xl tracking-tighter">
            <div className="relative flex items-center justify-center w-8 h-8 rounded-xl bg-gradient-to-br from-neon_secondary to-neon_accent_muted shadow-[0_0_15px_-3px_var(--tw-shadow-color)] shadow-neon_secondary/50">
              <Activity className="w-5 h-5 text-neon_text_light" />
            </div>
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-neon_text_light to-neon_tertiary">
              GymTracker
            </span>
          </div>
          <div className="flex items-center gap-6 text-sm font-semibold">
            <Link href="/login" className="text-neon_text_light/70 hover:text-neon_text_light transition-colors hidden sm:block">
              Connexion
            </Link>
            <Link 
              href="/register" 
              className="relative px-5 py-2 rounded-full overflow-hidden group bg-neon_text_light text-neon_bg_darkest transition-transform hover:scale-105 active:scale-95"
            >
              <span className="relative z-10 flex items-center gap-1 font-bold">Démarrer <ChevronRight className="w-4 h-4" /></span>
              <div className="absolute inset-0 bg-gradient-to-r from-white to-neon_text_light opacity-0 group-hover:opacity-10 transition-opacity" />
            </Link>
          </div>
        </div>
      </nav>

      <main className="relative pt-32 pb-16 px-6 z-10">
        {/* Hero Section */}
        <div className="max-w-5xl mx-auto text-center mt-16 md:mt-24 mb-32">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-neon_accent_muted bg-neon_accent_muted/20 text-neon_text_light/90 text-sm font-medium mb-8 backdrop-blur-sm shadow-[0_0_20px_rgba(90,24,154,0.15)] animate-fade-in-up">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-neon_tertiary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-neon_tertiary"></span>
            </span>
            Mistral AI : Intelligence Embarquée
          </div>
          
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-8 leading-[1.1] animate-fade-in-up" style={{ animationDelay: '100ms' }}>
            <span className="text-neon_text_light">Forgez votre</span>
            <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-neon_tertiary via-neon_secondary to-neon_primary drop-shadow-lg">
              Corps & Esprit.
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-neon_text_light/60 max-w-2xl mx-auto mb-10 leading-relaxed font-medium animate-fade-in-up" style={{ animationDelay: '200ms' }}>
            Oubliez la routine aveugle. Suivez vos entraînements, maîtrisez la surcharge progressive et laissez notre <strong className="text-neon_secondary">Coach IA</strong> optimiser chaque rep.
          </p>
          
          <div className="flex items-center justify-center gap-4 flex-col sm:flex-row animate-fade-in-up" style={{ animationDelay: '300ms' }}>
            <Link 
              href="/register" 
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-neon_secondary to-neon_primary text-neon_text_light px-8 py-4 rounded-full font-bold transition-all hover:scale-105 active:scale-95 shadow-[0_0_40px_-5px_var(--tw-shadow-color)] shadow-neon_secondary/60 hover:shadow-neon_secondary"
            >
              Créer un compte gratuit
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link 
              href="#features" 
              className="w-full sm:w-auto flex items-center justify-center px-8 py-4 rounded-full font-semibold text-neon_text_light/80 hover:text-neon_text_light hover:bg-neon_bg_light/40 transition-all border border-transparent hover:border-neon_accent_muted backdrop-blur-sm"
            >
              Découvrir la méthode
            </Link>
          </div>
        </div>

        {/* Bento Grid Features */}
        <div id="features" className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-6 pt-16">
          
          {/* Big Feature Component */}
          <div className="md:col-span-2 md:row-span-2 p-8 md:p-12 rounded-[2.5rem] border border-neon_bg_light bg-gradient-to-br from-neon_bg_light/30 to-neon_bg_darkest/50 backdrop-blur-xl group overflow-hidden relative transition-all hover:border-neon_secondary/50 hover:shadow-[0_0_50px_-15px_rgba(157,78,221,0.3)]">
            <div className="absolute top-0 right-0 p-8 opacity-[0.05] group-hover:opacity-[0.15] transition-opacity duration-500">
              <Brain className="w-56 h-56 text-neon_tertiary -rotate-12 transform group-hover:rotate-0 transition-transform duration-700" />
            </div>
            <div className="relative z-10 h-full flex flex-col justify-end mt-12">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-neon_primary to-neon_accent_muted flex items-center justify-center mb-8 shadow-xl">
                <Brain className="w-8 h-8 text-neon_text_light" />
              </div>
              <h3 className="text-3xl md:text-4xl font-bold mb-4 text-neon_text_light tracking-tight">Coach IA Mistral</h3>
              <p className="text-neon_text_light/70 leading-relaxed max-w-sm text-lg font-medium">
                Dès votre 2e séance, notre IA embarquée analyse automatiquement votre volume d'entraînement et vous pousse via des recommandations chirurgicales.
              </p>
            </div>
          </div>

          <div className="md:col-span-2 p-8 rounded-[2rem] border border-neon_bg_light bg-neon_bg_light/20 backdrop-blur-xl group transition-all hover:border-neon_secondary/40">
            <div className="flex flex-col sm:flex-row items-start gap-5">
              <div className="w-14 h-14 rounded-2xl bg-neon_accent_muted/40 flex items-center justify-center text-neon_tertiary shrink-0">
                <Target className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-neon_text_light mb-2">Saisie Ultra-Rapide</h3>
                <p className="text-neon_text_light/60 leading-relaxed font-medium">
                  Marre d'appuyer sur 10 boutons pendant vos temps de repos ? Le catalogue d'exercices et les champs de saisie se mémorisent et vous facilitent la vie. 
                </p>
              </div>
            </div>
          </div>

          <div className="md:col-span-1 p-8 rounded-[2rem] border border-neon_bg_light bg-neon_bg_light/20 backdrop-blur-xl group transition-all hover:border-neon_secondary/40 flex flex-col justify-between">
            <div className="w-14 h-14 rounded-2xl bg-neon_accent_muted/40 flex items-center justify-center text-neon_tertiary mb-6">
              <Activity className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-neon_text_light mb-2">Metrics Pures</h3>
              <p className="text-neon_text_light/60 text-sm font-medium leading-relaxed">Le Tonnage, vos RM, tout est calculé et centralisé automatiquement.</p>
            </div>
          </div>

          <div className="md:col-span-1 p-8 rounded-[2rem] border border-neon_bg_light bg-neon_bg_light/20 backdrop-blur-xl group transition-all hover:border-neon_secondary/40 flex flex-col justify-between">
            <div className="w-14 h-14 rounded-2xl bg-neon_accent_muted/40 flex items-center justify-center text-neon_tertiary mb-6">
              <History className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-neon_text_light mb-2">Data Blindée</h3>
              <p className="text-neon_text_light/60 text-sm font-medium leading-relaxed">Jamais effacé. Accédez en une seconde à votre carnet numérique où que vous soyez.</p>
            </div>
          </div>
          
        </div>

        {/* Banner CTA */}
        <div className="max-w-4xl mx-auto mt-32 p-12 md:p-16 rounded-[3rem] bg-gradient-to-br from-neon_primary to-neon_secondary text-center relative overflow-hidden shadow-[0_0_60px_rgba(157,78,221,0.5)] border border-neon_tertiary/30 pulse-border">
          <div className="absolute -top-[50%] -right-[20%] w-[100%] h-[200%] bg-neon_tertiary/20 blur-[100px] pointer-events-none transform rotate-12"></div>
          
          <div className="relative z-10">
            <h2 className="text-4xl md:text-5xl font-black text-neon_text_light mb-6 tracking-tight drop-shadow-md">Prêt à dominer vos séances ?</h2>
            <p className="text-neon_text_light/90 mb-10 max-w-xl mx-auto font-medium text-lg text-shadow-sm">Rejoignez l'élite silencieuse qui s'entraîne avec de la donnée brute et un coaching absolu.</p>
            <Link 
              href="/register" 
              className="inline-flex items-center justify-center px-10 py-5 bg-neon_bg_darkest/90 backdrop-blur-md text-neon_text_light rounded-full font-bold hover:scale-105 active:scale-95 transition-transform shadow-2xl border border-neon_bg_light"
            >
              Lancer ma progression <Zap className="w-5 h-5 ml-2 text-neon_tertiary drop-shadow-[0_0_10px_rgba(199,125,255,1)]" />
            </Link>
          </div>
        </div>
      </main>

      <footer className="border-t border-neon_bg_light py-10 text-center text-neon_text_light/40 text-sm font-medium">
        <p>&copy; {new Date().getFullYear()} GymTracker. Programmé et conçu pour la performance avec Mistral AI.</p>
      </footer>
    </div>
  );
}
