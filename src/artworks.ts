import { addedArtworks } from './collection-added.js';

export type Artwork = {
  slug: string;
  title: string;
  artist: string;
  year: string;
  movement: string;
  description: string;
  image: string;
  source: string;
  license: string;
  aspect: number;
  sourcePage?: string;
  zh?: [title: string, artist: string, description: string];
  dateStart?: number;
  dateEnd?: number;
};

const commons = "Wikimedia Commons";
const pd = "Public domain";

const originalArtworks: Artwork[] = [
  ["starry-night", "The Starry Night", "Vincent van Gogh", "1889", "Post-Impressionism", "A restless night sky rolls above Saint-Rémy in luminous currents. Van Gogh transforms observed landscape into rhythm and emotion, balancing the quiet village against a cosmos alive with movement.", 1.2524],
  ["sunflowers", "Sunflowers", "Vincent van Gogh", "1888", "Post-Impressionism", "Painted in Arles, this radiant still life turns a simple vase into an experiment in yellow. Thick, tactile brushwork gives each flower a different stage of life and decay.", 0.7926],
  ["mona-lisa", "Mona Lisa", "Leonardo da Vinci", "c. 1503–1519", "High Renaissance", "Leonardo’s portrait unites a quietly enigmatic sitter with an atmospheric, imaginary landscape. Delicate sfumato dissolves hard edges, making expression and distance feel perpetually in motion.", 0.67],
  ["last-supper", "The Last Supper", "Leonardo da Vinci", "c. 1495–1498", "High Renaissance", "Leonardo stages the instant after Christ announces betrayal. Perspective, gesture and grouping direct every reaction toward the calm central figure, turning a sacred meal into human drama.", 1.9190],
  ["pearl-earring", "Girl with a Pearl Earring", "Johannes Vermeer", "c. 1665", "Dutch Golden Age", "A young figure turns from darkness toward the viewer, caught in a fleeting moment. Light gathers on her lips, eyes and pearl, creating intimacy from remarkably economical means.", 0.6987],
  ["water-lilies", "Water Lilies", "Claude Monet", "1916", "Impressionism", "Monet removes the horizon and lets reflections, water and lilies share one shimmering surface. The garden pond becomes a field of changing color, weather and perception.", 2.1513],
  ["impression-sunrise", "Impression, Sunrise", "Claude Monet", "1872", "Impressionism", "Loose strokes evoke the misty harbor of Le Havre as an orange sun vibrates against cool blue-gray water. Its title gave a revolutionary movement its name.", 1.3007],
  ["birth-venus", "The Birth of Venus", "Sandro Botticelli", "c. 1484–1486", "Early Renaissance", "Venus arrives on shore upon a shell, propelled by winds and received by Spring. Botticelli favors lyrical line and idealized grace over strict naturalism.", 1.5496],
  ["the-kiss", "The Kiss", "Gustav Klimt", "1907–1908", "Vienna Secession", "Two figures merge within a field of gold, pattern and ornament. Klimt sets tender natural detail against jewel-like abstraction, making intimacy feel both private and monumental.", 0.7500],
  ["great-wave", "The Great Wave off Kanagawa", "Katsushika Hokusai", "c. 1831", "Ukiyo-e", "A towering wave curls over small boats while Mount Fuji remains distant and still. Hokusai compresses peril, scale and rhythm into one of printmaking’s most enduring designs.", 1.49],
  ["the-scream", "The Scream", "Edvard Munch", "1893", "Expressionism", "A figure stands on a bridge beneath a sky of convulsive color. The landscape echoes an internal cry, turning personal anxiety into a universal image of modern unease.", 0.8086],
  ["night-watch", "The Night Watch", "Rembrandt van Rijn", "1642", "Dutch Golden Age", "Rembrandt transforms a civic guard portrait into an unfolding event. Dramatic light, overlapping bodies and varied gestures give the company unusual momentum and theatrical presence.", 1.5006],
  ["liberty", "Liberty Leading the People", "Eugène Delacroix", "1830", "Romanticism", "An allegorical Liberty advances over the barricades beside citizens from different classes. Smoke, color and urgent diagonals turn recent revolution into a modern history painting.", 1.2636],
  ["grande-jatte", "A Sunday on La Grande Jatte", "Georges Seurat", "1884–1886", "Neo-Impressionism", "Parisians occupy a sunlit island in carefully measured stillness. Thousands of small color touches blend in the eye, combining optical theory with an enigmatic social panorama.", 1.49],
  ["wanderer", "Wanderer above the Sea of Fog", "Caspar David Friedrich", "c. 1818", "Romanticism", "A solitary traveler surveys peaks emerging from mist. Seen from behind, he becomes a proxy for the viewer confronting nature’s immensity and the limits of knowledge.", 0.7810],
  ["american-gothic", "American Gothic", "Grant Wood", "1930", "Regionalism", "A farmer and his daughter stand before a Gothic Revival house. Crisp detail and compressed space make the pair at once specific, iconic and open to sharply different interpretations.", 0.8322],
  ["whistlers-mother", "Arrangement in Grey and Black No. 1", "James McNeill Whistler", "1871", "Aestheticism", "Whistler’s mother sits in austere profile within an arrangement of restrained tones. The painting balances filial portraiture with the artist’s belief in art as visual harmony.", 1.1990],
  ["arnolfini", "The Arnolfini Portrait", "Jan van Eyck", "1434", "Northern Renaissance", "A richly dressed couple occupies a room dense with symbolic and material detail. Van Eyck’s tiny convex mirror expands the space and quietly implicates unseen witnesses.", 0.7289],
  ["garden-delights", "The Garden of Earthly Delights", "Hieronymus Bosch", "c. 1490–1510", "Northern Renaissance", "Bosch’s triptych moves from Eden through an impossible garden of earthly pleasure to a musical hell. Its teeming inventions still resist a single interpretation.", 1.7558],
  ["las-meninas", "Las Meninas", "Diego Velázquez", "1656", "Spanish Baroque", "The young infanta, attendants and artist share a room where mirrors and sightlines destabilize who is looking at whom. Court portraiture becomes a meditation on representation itself.", 0.86],
  ["milkmaid", "The Milkmaid", "Johannes Vermeer", "c. 1658–1660", "Dutch Golden Age", "A domestic servant pours milk in absorbed silence. Precise light and humble textures lend an everyday act an extraordinary concentration and dignity.", 0.8920],
  ["venus-urbino", "Venus of Urbino", "Titian", "1538", "Venetian Renaissance", "A reclining nude meets the viewer’s gaze within a warm domestic interior. Titian’s saturated color and soft transitions make flesh, fabric and space sensuously continuous.", 1.4222],
  ["creation-adam", "The Creation of Adam", "Michelangelo", "c. 1512", "High Renaissance", "God and Adam reach across a narrow interval, their nearly touching hands charged with potential. The economical gesture became an enduring emblem of creation and human aspiration.", 1.4595],
  ["school-athens", "The School of Athens", "Raphael", "1509–1511", "High Renaissance", "Ancient philosophers gather within an ideal classical architecture. Raphael orchestrates complex groups around Plato and Aristotle, uniting intellectual debate with lucid spatial order.", 1.5311],
  ["bal-du-moulin", "Dance at Le Moulin de la Galette", "Pierre-Auguste Renoir", "1876", "Impressionism", "Friends mingle at a Montmartre dance garden under flickering afternoon light. Renoir uses broken color and soft edges to make the crowd feel immediate and buoyant.", 1.3417],
  ["fighting-temeraire", "The Fighting Temeraire", "J. M. W. Turner", "1839", "Romanticism", "A small steam tug draws the veteran warship Temeraire toward its final berth. Turner sets industrial change against a blazing sunset, creating an elegy for a passing era.", 1.3474],
  ["olympia", "Olympia", "Édouard Manet", "1863", "Realism", "A modern courtesan confronts the viewer with an assured gaze. Manet’s flattened space, stark lighting and contemporary subject challenged the conventions of the academic nude.", 1.4579],
  ["red-blue-yellow", "Composition with Red, Blue and Yellow", "Piet Mondrian", "1930", "De Stijl", "Black lines and primary colors establish an asymmetrical equilibrium. Mondrian sought a universal visual order stripped of individual objects yet alive with tension and rhythm.", 0.9861],
  ["nighthawks", "Nighthawks", "Edward Hopper", "1942", "American Realism", "Four figures inhabit a brightly lit late-night diner sealed behind glass. Sparse streets and cinematic framing turn ordinary urban space into an image of modern solitude.", 1.8338],
  ["bedroom-arles", "The Bedroom", "Vincent van Gogh", "1889", "Post-Impressionism", "Van Gogh simplifies his room in Arles into tilted planes, firm outlines and expressive color. The deliberately unstable perspective makes a place of rest feel vivid and psychological.", 1.2813]
].map(([slug, title, artist, year, movement, description, aspect]) => ({
  slug: slug as string,
  title: title as string,
  artist: artist as string,
  year: year as string,
  movement: movement as string,
  description: description as string,
  image: `/artworks/${slug}.jpg`,
  source: commons,
  license: pd,
  aspect: aspect as number
}));

export const artworks: Artwork[] = [...originalArtworks, ...addedArtworks.map(art => ({...art, zh: art.zh as NonNullable<Artwork['zh']>}))];
