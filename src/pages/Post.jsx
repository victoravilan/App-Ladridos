import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import ReactMarkdown from 'react-markdown';
import { db } from '../firebase';

// Local fallback data
const localPosts = {
  'consejos-de-alimentacion': {
    title: 'Consejos de Alimentación para un Perro Sano y Feliz',
    imageUrl: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&q=80&w=1200',
    content: `
La nutrición es la base de la salud de tu perro. Una dieta equilibrada no solo le proporciona la energía que necesita para sus actividades diarias, sino que también fortalece su sistema inmunológico, mantiene su pelaje brillante y previene una multitud de problemas de salud. Pero con tantas opciones en el mercado, ¿cómo saber qué es lo mejor para tu fiel amigo?

### 1. Entiende las necesidades nutricionales de tu perro

Todos los perros necesitan una mezcla de proteínas, grasas, carbohidratos, vitaminas y minerales.

*   **Proteínas:** Son esenciales para el desarrollo muscular y la reparación de tejidos. Deben constituir al menos el 18% de su dieta. Busca fuentes de alta calidad como pollo, cordero, pescado o carne de res.
*   **Grasas:** Proporcionan energía concentrada y son cruciales para la absorción de vitaminas. Un 5-8% de grasa es un buen punto de partida. Los ácidos grasos como el Omega-3 y Omega-6 son vitales para una piel y un pelaje saludables.
*   **Carbohidratos:** Aportan energía y fibra. Fuentes como el arroz integral, la avena o las verduras son excelentes.

### 2. La edad, la raza y el nivel de actividad importan

*   **Cachorros:** Necesitan más calorías y proteínas para su crecimiento. Busca alimentos formulados específicamente para cachorros.
*   **Adultos:** Su dieta debe ser equilibrada para mantener su peso y nivel de energía.
*   **Seniors:** A medida que envejecen, su metabolismo se ralentiza. Pueden necesitar menos calorías pero más fibra y suplementos para las articulaciones.
*   **Raza:** Las razas grandes tienen predisposición a problemas articulares, por lo que pueden beneficiarse de alimentos con glucosamina. Las razas pequeñas, con metabolismos más rápidos, pueden necesitar alimentos más densos en energía.

### 3. ¿Pienso seco, comida húmeda o dieta BARF?

*   **Pienso seco (croquetas):** Es la opción más común. Es conveniente, ayuda a la limpieza dental y tiene una larga vida útil. Asegúrate de que el primer ingrediente sea una fuente de proteína animal.
*   **Comida húmeda:** Es más palatable y una buena fuente de hidratación, pero es más cara y perecedera.
*   **Dieta BARF (Biologically Appropriate Raw Food):** Consiste en alimentar a los perros con carne cruda, huesos y verduras. Sus defensores afirman que es más natural, pero requiere una preparación cuidadosa para evitar deficiencias nutricionales y riesgos bacterianos. Consulta siempre a un veterinario antes de empezar.

### 4. El agua es vital

Asegúrate de que tu perro siempre tenga acceso a agua fresca y limpia. La deshidratación puede ser peligrosa.

### 5. Cuidado con los "extras"

Las golosinas son excelentes para el entrenamiento, pero no deben superar el 10% de la ingesta calórica diaria de tu perro. Evita darles sobras de tu comida, ya que muchos alimentos humanos son tóxicos para ellos (chocolate, uvas, cebolla, ajo, etc.).

En resumen, la mejor dieta es la que se adapta a las necesidades individuales de tu perro. Observa su peso, su nivel de energía y la calidad de sus heces. Y ante la duda, tu veterinario es tu mejor aliado para diseñar el plan de nutrición perfecto para tu compañero de vida.
`
  },
  'entrenamiento-clima-y-razas': {
    title: 'Entrenamiento Canino: Adaptándolo al Clima y la Raza',
    imageUrl: 'https://images.unsplash.com/photo-1537151608804-ea2f1fa51139?auto=format&fit=crop&q=80&w=1200',
    content: `
El entrenamiento es una de las inversiones más importantes que puedes hacer en la relación con tu perro. Pero no existe un método único para todos. Factores como la raza y el clima en el que vives juegan un papel crucial en la eficacia y seguridad del entrenamiento.

### 1. Entender la mentalidad de la raza

Cada raza fue desarrollada con un propósito, y ese instinto sigue presente.

*   **Perros de pastoreo (Border Collie, Pastor Australiano):** Son extremadamente inteligentes y enérgicos. Necesitan trabajos que estimulen su mente. El agility, el flyball o los rompecabezas para perros son ideales. Sin un "trabajo", pueden volverse ansiosos o destructivos.
*   **Perros de caza (Labrador, Golden Retriever, Beagle):** Tienen un fuerte instinto de cobro y rastreo. Los juegos de buscar y traer son perfectos para ellos. Suelen ser muy motivados por la comida, lo que facilita el entrenamiento con recompensas.
*   **Terriers (Jack Russell, Bull Terrier):** Criados para cazar presas pequeñas, son valientes, tenaces e independientes. Requieren un dueño firme y paciente. Las sesiones de entrenamiento deben ser cortas y divertidas para mantener su atención.
*   **Perros nórdicos (Husky Siberiano, Malamute):** Son independientes y fueron criados para tirar de trineos durante largas distancias. No son los más obedientes en el sentido tradicional. Su entrenamiento debe basarse en una relación de respeto mutuo. Necesitan mucho ejercicio para no aburrirse.

### 2. Adaptar el entrenamiento al clima

*   **Climas cálidos:**
    *   Evita las horas de más calor. Entrena temprano por la mañana o al atardecer.
    *   Cuidado con el asfalto caliente, puede quemar sus almohadillas.
    *   Mantén a tu perro hidratado. Lleva agua a las sesiones de entrenamiento.
    *   Las razas braquicefálicas (con hocico chato) como el Pug o el Bulldog Francés son especialmente vulnerables al golpe de calor. Sus sesiones de ejercicio deben ser muy cortas y en lugares frescos.

*   **Climas fríos:**
    *   La mayoría de los perros toleran bien el frío, pero las razas de pelo corto o los perros pequeños pueden necesitar un abrigo.
    *   Protege sus almohadillas de la nieve, el hielo y la sal de las carreteras con bálsamos protectores o botitas.
    *   El frío puede hacer que los músculos y las articulaciones estén más rígidos. Realiza un calentamiento suave antes de empezar.

### 3. Seguridad ante todo

Independientemente de la raza o el clima, la seguridad es lo primero. Utiliza un arnés en lugar de un collar para evitar lesiones en el cuello, especialmente en razas pequeñas o con problemas respiratorios. Asegúrate de que tu perro esté identificado con un microchip y una placa en el collar.

En conclusión, un entrenamiento exitoso es un entrenamiento inteligente. Al comprender la herencia de tu perro y ser consciente de su entorno, no solo lograrás mejores resultados, sino que también garantizarás su bienestar y fortalecerás el vínculo que los une.
`
  },
  'educacion-canina-positiva': {
    title: 'La Guía Completa de Educación Canina en Positivo',
    imageUrl: 'https://images.unsplash.com/photo-1601758177266-bc599de87707?auto=format&fit=crop&q=80&w=1200',
    content: `
La educación canina ha evolucionado enormemente. Lejos quedan los métodos basados en el castigo y la dominancia. Hoy, la educación en positivo se ha consolidado como el método más eficaz y ético para construir una relación sólida y de confianza con nuestro perro.

### ¿Qué es la educación en positivo?

Se basa en un principio simple: recompensar los comportamientos que nos gustan para que se repitan, e ignorar o redirigir los que no nos gustan. No se utiliza el castigo físico, los gritos ni las herramientas aversivas (collares de ahogo, de pinchos o eléctricos).

### Los 4 pilares de la educación en positivo:

1.  **El refuerzo positivo:** Es el pilar fundamental. Cuando tu perro hace algo bien (sentarse, venir cuando lo llamas), lo premias. La recompensa puede ser una golosina, una caricia, un juguete o una palabra amable. El perro asocia ese comportamiento con algo bueno y querrá repetirlo.
2.  **El timing es crucial:** La recompensa debe llegar inmediatamente después de la acción deseada (en menos de 2 segundos). Si tardas más, el perro no sabrá qué estás premiando. El uso de un "marcador" como la palabra "¡bien!" o un clicker puede ayudar a señalar el instante exacto.
3.  **Ignorar o redirigir lo no deseado:** Si tu cachorro te muerde las manos jugando, en lugar de regañarle, chilla un "¡ay!" agudo y retira la mano. Aprenderá que si muerde, el juego se acaba. Si salta sobre las visitas, en lugar de empujarlo, ignóralo hasta que tenga las cuatro patas en el suelo y entonces prémialo.
4.  **Gestión del entorno:** Prevenir es mejor que curar. Si no quieres que tu perro muerda tus zapatos, no los dejes a su alcance. Si le estás enseñando a no robar comida de la mesa, no dejes comida sin vigilancia.

### Beneficios de la educación en positivo:

*   **Fortalece el vínculo:** Se basa en la confianza y la comunicación, no en el miedo.
*   **Fomenta la iniciativa:** El perro no tiene miedo de probar cosas nuevas por si se equivoca.
*   **Es más eficaz a largo plazo:** Los comportamientos aprendidos con refuerzo positivo son más sólidos.
*   **Es divertido para ambos:** El entrenamiento se convierte en un juego, no en una batalla.

### Empezando con la educación en positivo:

*   **Sesiones cortas y divertidas:** 5-10 minutos, varias veces al día, es más efectivo que una hora seguida.
*   **Paciencia y consistencia:** Todos en la familia deben seguir las mismas reglas.
*   **Busca un profesional cualificado:** Si te sientes atascado, un educador canino que trabaje en positivo puede ser de gran ayuda.

Educar a un perro en positivo no es ser permisivo, es ser inteligente. Es entender cómo aprenden y usar ese conocimiento para guiarlos con respeto y empatía. El resultado es un perro equilibrado, feliz y un compañero para toda la vida.
`
  }
};

export default function Post() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async () => {
      setLoading(true);
      try {
        const docRef = doc(db, 'posts', postId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setPost(docSnap.data());
        } else {
          console.log("No such document in Firestore, falling back to local.");
          if (localPosts[postId]) {
            setPost(localPosts[postId]);
          } else {
            setPost(null);
          }
        }
      } catch (error) {
        console.error("Error fetching post, falling back to local:", error);
        if (localPosts[postId]) {
          setPost(localPosts[postId]);
        } else {
          setPost(null);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [postId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fdfaf6] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#c26a2e] border-t-transparent"></div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-[#fdfaf6] flex flex-col items-center justify-center px-4">
        <span className="material-symbols-rounded text-6xl text-gray-300 mb-4">search_off</span>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Artículo no encontrado</h2>
        <p className="text-gray-500 mb-6 text-center">Parece que este artículo no existe o ha sido movido.</p>
        <button 
          onClick={() => navigate('/patas')}
          className="bg-[#c26a2e] text-white px-6 py-3 rounded-full font-bold hover:bg-[#a5541f] transition-colors"
        >
          Volver al Blog
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fdfaf6] pb-24 animate-fade-in">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <button 
            onClick={() => navigate('/patas')}
            className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-gray-100 transition-colors text-gray-600"
          >
            <span className="material-symbols-rounded">arrow_back</span>
          </button>
          <span className="font-bold text-[#c26a2e] tracking-tight">Blog Patas</span>
          <div className="w-10"></div> {/* Spacer for centering */}
        </div>
      </header>

      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        {/* Header Section */}
        <div className="mb-8 md:mb-12 text-center">
          <span className="inline-block bg-[#ffe7d2] text-[#c26a2e] text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-4">
            Cuidado y Educación
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 leading-tight mb-6">
            {post.title}
          </h1>
          <div className="flex items-center justify-center text-sm text-gray-500 space-x-4">
            <span className="flex items-center"><span className="material-symbols-rounded text-[18px] mr-1">schedule</span> 5 min read</span>
            <span className="flex items-center"><span className="material-symbols-rounded text-[18px] mr-1">calendar_today</span> Hoy</span>
          </div>
        </div>

        {/* Featured Image */}
        {post.imageUrl && (
          <div className="mb-10 md:mb-16 rounded-3xl overflow-hidden shadow-lg border border-gray-100">
            <img 
              src={post.imageUrl} 
              alt={post.title} 
              className="w-full h-[300px] md:h-[500px] object-cover"
            />
          </div>
        )}

        {/* Content Section with styling for ReactMarkdown */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-12 prose prose-lg prose-headings:text-gray-900 prose-headings:font-bold prose-h3:text-2xl prose-h3:mt-8 prose-h3:mb-4 prose-p:text-gray-700 prose-p:leading-relaxed prose-li:text-gray-700 prose-a:text-[#c26a2e] prose-strong:text-gray-900 prose-ul:list-disc prose-ul:pl-5 prose-li:mb-2 max-w-none">
          <style>{`
            .prose h3 { font-size: 1.5rem; font-weight: 800; color: #1f2937; margin-top: 2rem; margin-bottom: 1rem; }
            .prose p { color: #4b5563; line-height: 1.8; margin-bottom: 1.5rem; font-size: 1.125rem; }
            .prose ul { list-style-type: disc; padding-left: 1.5rem; margin-bottom: 1.5rem; color: #4b5563; }
            .prose li { margin-bottom: 0.75rem; line-height: 1.6; }
            .prose strong { font-weight: 700; color: #111827; }
          `}</style>
          <ReactMarkdown>{post.content}</ReactMarkdown>
        </div>
      </article>
    </div>
  );
}
