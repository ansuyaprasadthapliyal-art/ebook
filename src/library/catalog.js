/**
 * Library Catalog & Category Definitions for Liréa Books
 * Contains TOP_30_CATEGORIES_CATALOG and buildCompleteLibraryCatalog().
 */

export const TOP_30_CATEGORIES_CATALOG = [
  { id: 'all',          rank: 'ALL', name: 'All Books',    badge: 'Legal PDF Library',      swatch: 'linear-gradient(135deg, #9c2b34, #ae7720)' },

  // Categories Mapped to 100% Legal Public Domain & CC-BY Kindle/Gutenberg Bestsellers (PDF Extracted Editions)
  {
    id: 'Self-Help', rank: '#1', name: 'Self-Help', badge: '13.8% • 5.6h/wk', swatch: 'linear-gradient(135deg, #0f766e, #115e59)',
    paidTitle: 'Think and Grow Rich (1937 Original PDF)', paidAuthor: 'Napoleon Hill', paidPrice: '$11.99',
    freeTitle: 'As a Man Thinketh (PDF)', freeAuthor: 'James Allen (1903)',
    paidChapters: [
      {
        title: 'Chapter I · Thoughts Are Things',
        paragraphs: [
          'Truly, thoughts are things, and powerful things at that, when they are mixed with definiteness of purpose, persistence, and a burning desire for their translation into material or intellectual riches.',
          'When Edwin C. Barnes stepped down from the freight train in Orange, New Jersey, he may have resembled a tramp, but his thoughts were those of a king. He had a single, definite purpose: to become the business associate of Thomas A. Edison.',
          'He did not say to himself, "I will try to persuade Edison to give me a job." He said, "I will see Edison and put him on notice that I have come to go into business with him."',
          'One of the most common causes of failure is the habit of quitting when one is overtaken by temporary defeat. Every person is guilty of this mistake at one time or another.'
        ]
      },
      {
        title: 'Chapter II · Desire: The Starting Point of All Achievement',
        paragraphs: [
          'Wishing will not bring riches. But desiring riches with a state of mind that becomes an obsession, then planning definite ways and means to acquire them, and backing those plans with persistence which does not recognize failure, will bring riches.',
          'Every human being who reaches the age of understanding of the purpose of money wishes for it. Wishing is passive; definite desire coupled with daily action transforms character and circumstance.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · Thought and Character',
        paragraphs: [
          'The aphorism, "As a man thinketh in his heart so is he," not only embraces the whole of a man’s being, but is so comprehensive as to reach out to every condition and circumstance of his life. A man is literally what he thinks, his character being the complete sum of all his thoughts.',
          'As the plant springs from, and could not be without, the seed, so every act of a man springs from the hidden seeds of thought, and could not have appeared without them.',
          'Man is made or unmade by himself; in the armory of thought he forges the weapons by which he destroys himself; he also fashions the tools with which he builds for himself heavenly mansions of joy and strength and peace.',
          'Calmness of mind is one of the beautiful jewels of wisdom. It is the result of long and patient effort in self-control. Its presence is an indication of ripened experience, and of a more than ordinary knowledge of the laws and operations of thought.'
        ]
      },
      {
        title: 'Chapter II · Effect of Thought on Circumstances',
        paragraphs: [
          'A man’s mind may be likened to a garden, which may be intelligently cultivated or allowed to run wild; but whether cultivated or neglected, it must, and will, bring forth. If no useful seeds are put into it, then an abundance of useless weed-seeds will fall therein, and will continue to produce their kind.',
          'Just as a gardener cultivates his plot, keeping it free from weeds, and growing the flowers and fruits which he requires, so may a man tend the garden of his mind, weeding out all the wrong, useless, and impure thoughts, and cultivating toward perfection the flowers and fruits of right, useful, and pure thoughts.'
        ]
      }
    ]
  },
  {
    id: 'Mythology', rank: '#2', name: 'Mythology', badge: '9.4% • 4.8h/wk', swatch: 'linear-gradient(135deg, #b45309, #78350f)',
    paidTitle: 'The Ramayana & Mahabharata (PDF)', paidAuthor: 'Romesh Chunder Dutt (1899)', paidPrice: '$12.50',
    freeTitle: 'The Bhagavad Gita · Song Celestial (PDF)', freeAuthor: 'Sir Edwin Arnold (1885)',
    paidChapters: [
      {
        title: 'Book I · Ayodhya and the Royal Sacrifice',
        paragraphs: [
          'Rich in royal worth and valor, rich in holy Vedic lore, Dasaratha ruled his empire in the happy days of yore. Where Kosala’s fertile valleys by Sarayu’s waterssteen, lay the ancient town Ayodhya, brightest city ever seen.',
          'Peaceful lived the righteous people, rich in wealth and rich in grain; no untruthful word was spoken in the monarch’snoble reign. Every palace, every mansion gleamed with gems and golden art, and a deeper sense of duty dwelt within each citizen’s heart.',
          'When the time of trial dawned upon the royal house, Rama chose the path of exile without a murmur of regret, proving that honor and the keeping of one’s word stand higher than a throne.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter II · Sankhya-Yoga: The Book of Doctrines',
        paragraphs: [
          'Never the spirit was born; the spirit shall cease to be never; Never was time it was not; End and Beginning are dreams! Birthless and deathless and changeless remaineth the spirit for ever; Death hath not touched it at all, dead though the house of it seems!',
          'Who knoweth it exhaustless, self-sustained, Immortal, indestructible—shall such Say, "I have killed a man, or caused to kill?" Nay, but as when one layeth His worn-out robes away, And, taking new ones, sayeth, "These will I wear to-day!" So putteth by the spirit Lightly its garb of flesh, And passeth to inherit A residence afresh.',
          'With thy work be right! Let the motive be in the deed and not in the event. Be not one whose motive for action is the hope of reward, nor let thy life be spent in inaction.',
          'Perform every duty with thy heart fixed on the Supreme Soul, renouncing attachment to the fruits, and remaining even-tempered in success and failure; for this evenness of temper is called Yoga.'
        ]
      }
    ]
  },
  {
    id: 'Finance', rank: '#3', name: 'Finance', badge: '8.1% • 5.1h/wk', swatch: 'linear-gradient(135deg, #15803d, #14532d)',
    paidTitle: 'The Richest Man in Babylon (1926 PDF)', paidAuthor: 'George S. Clason', paidPrice: '$10.99',
    freeTitle: 'The Science of Getting Rich (PDF)', freeAuthor: 'Wallace D. Wattles (1910)',
    paidChapters: [
      {
        title: 'Chapter I · Seven Cures for a Lean Purse',
        paragraphs: [
          'In the annals of history there lived no city more glamorous than Babylon. Its wealth was not an accident of nature, for it stood beside a river in an arid plain without forests or mines; rather, its riches were the fruit of practical financial wisdom.',
          'The First Cure: Start thy purse to fattening. For every ten coins thou placest within thy purse, take out for use but nine. Thy purse will start to fatten at once and its increasing weight will feel good in thy hand and bring satisfaction to thy soul.',
          'The Second Cure: Control thy expenditures. Budget thy necessary expenses so that thou mayest have coins to pay for thy necessities, to pay for thy enjoyments and to gratify thy worthwhile desires without spending more than nine-tenths of thy earnings.',
          'The Third Cure: Make thy gold multiply. Put each coin to laboring that it may reproduce its kind even as the flocks of the field and help bring to thee income, a stream of wealth that shall flow constantly into thy purse.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · The Right to Be Rich',
        paragraphs: [
          'Whatever may be said in praise of poverty, the fact remains that it is not possible to live a really complete or successful life unless one is rich. No man can rise to his greatest possible height in talent or soul development unless he has plenty of money.',
          'To unfold the soul and to develop talent, one must have many things to use, and one cannot have these things unless one has money to buy them with.',
          'Success in life is becoming what you want to be; you can become what you want to be only by making use of things, and you can have the free use of things only as you become rich enough to buy them.'
        ]
      }
    ]
  },
  {
    id: 'Romance', rank: '#4', name: 'Romance', badge: '7.3% • 7.8h/wk', swatch: 'linear-gradient(135deg, #be185d, #831843)',
    paidTitle: 'The Great Gatsby (1925 Original PDF)', paidAuthor: 'F. Scott Fitzgerald', paidPrice: '$10.50',
    freeTitle: 'Pride and Prejudice (PDF)', freeAuthor: 'Jane Austen (1813)',
    paidChapters: [
      {
        title: 'Chapter I · West Egg & The Green Light',
        paragraphs: [
          'In my younger and more vulnerable years my father gave me some advice that I’ve been turning over in my mind ever since. "Whenever you feel like criticizing any one," he told me, "just remember that all the people in this world haven’t had the advantages that you’ve had."',
          'He didn’t say any more, but we’ve always been unusually communicative in a reserved way, and I understood that he meant a great deal more than that. In consequence, I’m inclined to reserve all judgments, a habit that has opened up many curious natures to me.',
          'Fifty feet away a figure had emerged from the shadow of my neighbor’s mansion and was standing with his hands in his pockets regarding the silver pepper of the stars. He stretched out his arms toward the dark water in a curious way, and, far as I was from him, I could have sworn he was trembling. Involuntarily I glanced seaward—and distinguished nothing except a single green light, minute and far away, that might have been the end of a dock.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · Longbourn Estate',
        paragraphs: [
          'It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife. However little known the feelings or views of such a man may be on his first entering a neighbourhood, this truth is so well fixed in the minds of the surrounding families, that he is considered the rightful property of some one or other of their daughters.',
          '"My dear Mr. Bennet," said his lady to him one day, "have you heard that Netherfield Park is let at last?" Mr. Bennet replied that he had not.',
          '"But it is," returned she; "for Mrs. Long has just been here, and she told me all about it." Mr. Bennet made no answer. "Do you not want to know who has taken it?" cried his wife impatiently. "You want to tell me, and I have no objection to hearing it."',
          'Mr. Bennet was so odd a mixture of quick parts, sarcastic humour, reserve, and caprice, that the experience of three-and-twenty years had been insufficient to make his wife understand his character.'
        ]
      }
    ]
  },
  {
    id: 'Thriller', rank: '#5', name: 'Thriller', badge: '6.2% • 6.8h/wk', swatch: 'linear-gradient(135deg, #374151, #111827)',
    paidTitle: 'The Mysterious Affair at Styles (PDF)', paidAuthor: 'Agatha Christie (1920)', paidPrice: '$11.50',
    freeTitle: 'The Adventures of Sherlock Holmes (PDF)', freeAuthor: 'Sir Arthur Conan Doyle (1892)',
    paidChapters: [
      {
        title: 'Chapter I · I Go to Styles',
        paragraphs: [
          'The intense interest aroused in the public by what was known at the time as "The Styles Case" has now somewhat subsided. Nevertheless, in view of the world-wide notoriety which attended it, I have been asked, both by my friend Poirot and the family themselves, to write an account of the whole story.',
          'Styles Court had been bought by Mr. Cavendish early in his boyhood. Right in the heart of Essex, it was a fine old manor surrounded by quiet gardens—until the night the locked door of Mrs. Inglethorp’s bedroom concealed a crime that baffled everyone except a certain retired Belgian detective with egg-shaped head and meticulous order.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Adventure I · A Scandal in Bohemia',
        paragraphs: [
          'To Sherlock Holmes she is always the woman. I have seldom heard him mention her under any other name. In his eyes she eclipses and predominates the whole of her sex. It was not that he felt any emotion akin to love for Irene Adler. All emotions, and that one particularly, were abhorrent to his cold, precise but admirably balanced mind.',
          'He was, I take it, the most perfect reasoning and observing machine that the world has seen, but as a lover he would have placed himself in a false position. Grit in a sensitive instrument, or a crack in one of his own high-power lenses, would not be more disturbing than a strong emotion in a nature such as his.',
          '"You see, but you do not observe," Holmes remarked to me from his armchair in Baker Street. "The distinction is clear. For example, you have frequently seen the steps which lead up from the hall to this room. How often? Hundreds of times. Then how many are there?"',
          '"It is a capital mistake to theorize before one has data. Insensibly one begins to twist facts to suit theories, instead of theories to suit facts."'
        ]
      }
    ]
  },
  {
    id: 'Coding', rank: '#6', name: 'Coding', badge: '5.5% • 5.4h/wk', swatch: 'linear-gradient(135deg, #2563eb, #1e3a8a)',
    paidTitle: 'Eloquent JavaScript (CC-BY Edition PDF)', paidAuthor: 'Marijn Haverbeke', paidPrice: '$14.99',
    freeTitle: 'Pro Git (Open-Source CC-BY PDF)', freeAuthor: 'Scott Chacon & Ben Straub',
    paidChapters: [
      {
        title: 'Chapter I · Values, Types, and Operators',
        paragraphs: [
          'Below the surface of the machine, the program moves. Without effort, it expands and contracts. In great harmony, electrons scatter and regroup. The forms on the monitor are but ripples on the water. The essence stays invisibly below.',
          'Inside the computer’s world, there is only data. You can read data, modify data, create new data—all of which is stored as long sequences of bits. Any piece of discrete information can be reduced to a sequence of zeros and ones and thus represented in bits.',
          'A good programming language helps the programmer by allowing them to talk about the actions that the computer has to perform on a higher level. It helps omit details, provides convenient building blocks, and makes those blocks easy to compose.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · Getting Started with Version Control',
        paragraphs: [
          'Version control is a system that records changes to a file or set of files over time so that you can recall specific versions later. It allows you to revert selected files back to a previous state, revert the entire project, compare changes over time, and see who last modified something.',
          'Unlike older centralized systems that store only a list of file-based changes, Git thinks of its data more like a series of snapshots of a miniature filesystem. Every time you commit, or save the state of your project, Git basically takes a picture of what all your files look like at that moment and stores a reference to that snapshot.'
        ]
      }
    ]
  },
  {
    id: 'Spirituality', rank: '#7', name: 'Spirituality', badge: '4.6% • 4.3h/wk', swatch: 'linear-gradient(135deg, #a16207, #713f12)',
    paidTitle: 'Siddhartha (1922 Classic PDF)', paidAuthor: 'Hermann Hesse', paidPrice: '$10.99',
    freeTitle: 'Raja Yoga & Karma Yoga (PDF)', freeAuthor: 'Swami Vivekananda (1896)',
    paidChapters: [
      {
        title: 'Chapter I · The Son of the Brahman',
        paragraphs: [
          'In the shade of the house, in the sunshine of the riverbank near the boats, in the shade of the Sal-wood forest, in the shade of the fig tree is where Siddhartha grew up, the handsome son of the Brahman, the young falcon, together with his friend Govinda.',
          'Sun tanned his light shoulders by the banks of the river when bathing, performing the sacred ablutions, the sacred offerings. In the mango grove, shade poured into his black eyes, when playing as a boy, when his mother sang, when the sacred offerings were made, when his father, the scholar, taught him, when the wise men talked.',
          'Already he knew how to speak the Om silently—the word of words—to speak it silently into himself while inhaling, to speak it silently out of himself while exhaling, with all the concentration of its soul.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · Introductory to Raja Yoga',
        paragraphs: [
          'All our knowledge is based upon experience. What we call inferential knowledge, in which we go from the less to the more general, or from the general to the particular, has experience as its basis. In what are called the exact sciences, people easily find the truth, because it appeals to the particular experiences of every human being.',
          'The science of Raja Yoga proposes to put before humanity a practical and scientifically worked out method of reaching this truth. In the first place, every science must have its own method of investigation. It isUsing the mind itself as the instrument of observation, disciplined concentration reveals the inner laws of consciousness.'
        ]
      }
    ]
  },
  {
    id: 'Business', rank: '#8', name: 'Business', badge: '3.9% • 4.9h/wk', swatch: 'linear-gradient(135deg, #0369a1, #0c4a6e)',
    paidTitle: 'The Wealth of Nations (Annotated PDF)', paidAuthor: 'Adam Smith (1776)', paidPrice: '$12.99',
    freeTitle: 'The Art of War (1910 Giles PDF)', freeAuthor: 'Sun Tzu',
    paidChapters: [
      {
        title: 'Book I · Of the Division of Labour',
        paragraphs: [
          'The greatest improvement in the productive powers of labour, and the greater part of the skill, dexterity, and judgment with which it is any where directed, or applied, seem to have been the effects of the division of labour.',
          'It is not from the benevolence of the butcher, the brewer, or the baker, that we expect our dinner, but from their regard to their own interest. We address ourselves, not to their humanity but to their self-love, and never talk to them of our own necessities but of their advantages.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · Laying Plans',
        paragraphs: [
          'Sun Tzu said: The art of war is of vital importance to the State. It is a matter of life and death, a road either to safety or to ruin. Hence it is a subject of inquiry which can on no account be neglected.',
          'The art of war, then, is governed by five constant factors, to be taken into account in one’s deliberations, when seeking to determine the conditions obtaining in the field. These are: The Moral Law; Heaven; Earth; The Commander; Method and discipline.',
          'Supreme excellence consists in breaking the enemy’s resistance without fighting. Know the enemy and know yourself; in a hundred battles you will never be in peril.'
        ]
      }
    ]
  },
  {
    id: 'Biography', rank: '#9', name: 'Biography', badge: '3.2% • 4.5h/wk', swatch: 'linear-gradient(135deg, #6d28d9, #4c1d95)',
    paidTitle: 'Up from Slavery (1901 PDF)', paidAuthor: 'Booker T. Washington', paidPrice: '$9.99',
    freeTitle: 'The Autobiography of Benjamin Franklin (PDF)', freeAuthor: 'Benjamin Franklin (1791)',
    paidChapters: [
      {
        title: 'Chapter I · A Slave Among Slaves',
        paragraphs: [
          'I was born a slave on a plantation in Franklin County, Virginia. I am not quite sure of the exact place or exact date of my birth, but at any rate I suspect I must have been born somewhere and at some time. As nearly as I have been able to learn, I was born near a cross-roads post-office called Hale’s Ford.',
          'I have learned that success is to be measured not so much by the position that one has reached in life as by the obstacles which he has overcome while trying to succeed.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Part I · Early Life & Love of Books',
        paragraphs: [
          'From a child I was fond of reading, and all the little money that came into my hands was ever laid out in books. Pleased with the Pilgrim’s Progress, my first collection was of John Bunyan’s works in separate little volumes.',
          'I conceived the bold and arduous project of arriving at moral perfection. I wished to live without committing any fault at any time; I would conquer all that either natural inclination, custom, or company might lead me into, practicing thirteen virtues week by week: Temperance, Silence, Order, Resolution, Frugality, Industry, Sincerity, Justice, Moderation, Cleanliness, Tranquillity, Chastity, and Humility.'
        ]
      }
    ]
  },
  {
    id: 'Historical', rank: '#10', name: 'Historical', badge: '2.7% • 5.2h/wk', swatch: 'linear-gradient(135deg, #99222c, #44111b)',
    paidTitle: 'A Tale of Two Cities (PDF)', paidAuthor: 'Charles Dickens (1859)', paidPrice: '$10.99',
    freeTitle: 'The Count of Monte Cristo (PDF)', freeAuthor: 'Alexandre Dumas (1844)',
    paidChapters: [
      {
        title: 'Book the First · Recalled to Life',
        paragraphs: [
          'It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness, it was the epoch of belief, it was the epoch of incredulity, it was the season of Light, it was the season of Darkness, it was the spring of hope, it was the winter of despair.',
          'We had everything before us, we had nothing before us, we were all going direct to Heaven, we were all going direct the other way—in short, the period was so far like the present period, that some of its noisiest authorities insisted on its being received, for good or for evil, in the superlative degree of comparison only.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · Marseilles—The Arrival',
        paragraphs: [
          'On the 24th of February, 1815, the look-out at Notre-Dame de la Garde signalled the three-master, the Pharaon, from Smyrna, Trieste, and Naples. Aimming straight for the harbor, Edmond Dantès stood at the helm with the quiet confidence of youth, unaware of the conspiracy waiting ashore.',
          'All human wisdom is contained in these two words—Wait and Hope.'
        ]
      }
    ]
  },
  {
    id: 'Sci-Fi', rank: '#11', name: 'Sci-Fi', badge: '2.5% • 7.4h/wk', swatch: 'linear-gradient(135deg, #4338ca, #312e81)',
    paidTitle: 'Twenty Thousand Leagues Under the Seas (PDF)', paidAuthor: 'Jules Verne (1870)', paidPrice: '$11.99',
    freeTitle: 'The Time Machine (PDF)', freeAuthor: 'H. G. Wells (1895)',
    paidChapters: [
      {
        title: 'Part I · A Shifting Reef & The Nautilus',
        paragraphs: [
          'The year 1866 was signalised by a remarkable incident, a mysterious and puzzling phenomenon, which doubtless no one has yet forgotten. Not to mention rumours which agitated the maritime population and excited the public mind, even in the interior of continents, seafaring men were particularly excited.',
          '"The sea is everything," Captain Nemo said as the panels of the salon parted to reveal the illuminated ocean depths. "It covers seven tenths of the terrestrial globe. Its breath is pure and healthy. It is an immense desert, where man is never lonely, for he feels life stirring on all sides."'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · The Fourth Dimension',
        paragraphs: [
          'The Time Traveller (for so it will be convenient to speak of him) was expounding a recondite matter to us. His grey eyes shone and twinkled, and his usually pale face was flushed and animated. The fire burned brightly, and the soft radiance of the incandescent lights in the lilies of silver caught the bubbles that flashed and passed in our glasses.',
          '"Clearly," the Time Traveller proceeded, "any real body must have extension in four directions: it must have Length, Breadth, Thickness, and—Duration. Actually there are four dimensions, three which we call the three planes of Space, and a fourth, Time."'
        ]
      }
    ]
  },
  {
    id: 'Psychology', rank: '#12', name: 'Psychology', badge: '2.1% • 4.7h/wk', swatch: 'linear-gradient(135deg, #7e22ce, #581c87)',
    paidTitle: 'The Interpretation of Dreams (1913 PDF)', paidAuthor: 'Sigmund Freud', paidPrice: '$12.50',
    freeTitle: 'Beyond Good and Evil (PDF)', freeAuthor: 'Friedrich Nietzsche (1886)',
    paidChapters: [
      {
        title: 'Chapter I · The Scientific Literature of Dream-Problems',
        paragraphs: [
          'In the pages that follow I shall demonstrate that there is a psychological technique which makes it possible to interpret dreams, and that on the application of this procedure every dream will reveal itself as a psychical structure, full of significance, and one which may be assigned to a specific place in the psychic activities of the waking state.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · Prejudices of Philosophers',
        paragraphs: [
          'The Will to Truth, which is to tempt us to many a hazardous enterprise, the famous Truthfulness of which all philosophers have hitherto spoken with respect, what questions has this Will to Truth not laid before us!',
          'He who fights with monsters might take care lest he thereby become a monster. And if you gaze for long into an abyss, the abyss gazes also into you.'
        ]
      }
    ]
  },
  {
    id: 'Classics', rank: '#13', name: 'Classics', badge: '1.8% • 4.1h/wk', swatch: 'linear-gradient(135deg, #78350f, #451a03)',
    paidTitle: 'Jane Eyre (1847 Collector PDF)', paidAuthor: 'Charlotte Brontë', paidPrice: '$10.99',
    freeTitle: 'Wuthering Heights (PDF)', freeAuthor: 'Emily Brontë (1847)',
    paidChapters: [
      {
        title: 'Chapter I · Gateshead Hall',
        paragraphs: [
          'There was no possibility of taking a walk that day. We had been wandering, indeed, in the leafless shrubbery an hour in the morning; but since dinner (Mrs. Reed, when there was no company, dined early) the cold winter wind had brought with it clouds so sombre, and a rain so penetrating, that further out-door exercise was now out of the question.',
          'I was glad of it: I never liked long walks, especially on chilly afternoons. With Bewick’s History of British Birds on my knee, I was then happy inside the curtained window-seat.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · 1801 at Thrushcross Grange',
        paragraphs: [
          '1801.—I have just returned from a visit to my landlord—the solitary neighbour that I shall be troubled with. This is certainly a beautiful country! In all England, I do not believe that I could have fixed on a situation so completely removed from the stir of society. A perfect misanthropist’s heaven: and Mr. Heathcliff and I are such a suitable pair to divide the desolation between us.'
        ]
      }
    ]
  },
  {
    id: 'Manga', rank: '#14', name: 'Manga', badge: '1.6% • 6.9h/wk', swatch: 'linear-gradient(135deg, #e11d48, #881337)',
    paidTitle: 'The Book of Five Rings · Gorin No Sho (PDF)', paidAuthor: 'Miyamoto Musashi (1645)', paidPrice: '$9.99',
    freeTitle: 'Bushido: The Soul of Japan (PDF)', freeAuthor: 'Inazo Nitobe (1900)',
    paidChapters: [
      {
        title: 'The Book of Earth · Way of the Sword',
        paragraphs: [
          'Strategy is the craft of the warrior. Commanders must enact the craft, and troopers should know this Way. Starting with the spirit of overcoming men, you must study the breadth of single combat and the rhythm of large-scale engagement.',
          'Perceive that which cannot be seen with the eye. Do nothing which is of no use.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · Bushido as an Ethical System',
        paragraphs: [
          'Chivalry is a flower no less indigenous to the soil of Japan than its emblem, the cherry blossom; nor is it a dried-up specimen of an antique virtue preserved in the herbarium of our history. It is still a living object of power and beauty among us; and if it assumes no tangible shape or form, it not the less scents the moral atmosphere.'
        ]
      }
    ]
  },
  {
    id: 'Geopolitics', rank: '#15', name: 'Geopolitics', badge: '1.4% • 4.2h/wk', swatch: 'linear-gradient(135deg, #9a3412, #431407)',
    paidTitle: 'The Prince (1532 Annotated PDF)', paidAuthor: 'Niccolò Machiavelli', paidPrice: '$10.99',
    freeTitle: 'The Republic (Jowett Translation PDF)', freeAuthor: 'Plato',
    paidChapters: [
      {
        title: 'Chapter I · How Many Kinds of Principalities There Are',
        paragraphs: [
          'All states, all powers, that have held and hold rule over men have been and are either republics or principalities. Principalities are either hereditary, in which the family has been long established; or they are new.',
          'Because just as those who draw landscapes place themselves below in the plain to contemplate the nature of the mountains and of lofty places, and in order to contemplate the plains place themselves upon high mountains, even so to understand the nature of the people it needs to be a prince, and to understand that of princes it needs to be of the people.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Book VII · The Allegory of the Cave',
        paragraphs: [
          'And now, I said, let me show in a figure how far our nature is enlightened or unenlightened:—Behold! human beings living in an underground den, which has a mouth open towards the light and reaching all along the den; here they have been from their childhood, and have their legs and necks chained so that they cannot move, and can only see before them, being prevented by the chains from turning round their heads.'
        ]
      }
    ]
  },
  {
    id: 'Young Adult', rank: '#16', name: 'Young Adult', badge: '1.2% • 5.5h/wk', swatch: 'linear-gradient(135deg, #db2777, #831843)',
    paidTitle: 'Little Women (1868 Complete PDF)', paidAuthor: 'Louisa May Alcott', paidPrice: '$9.99',
    freeTitle: 'Anne of Green Gables (PDF)', freeAuthor: 'L. M. Montgomery (1908)',
    paidChapters: [
      {
        title: 'Chapter I · Playing Pilgrims',
        paragraphs: [
          '"Christmas won’t be Christmas without any presents," grumbled Jo, lying on the rug. "It’s so dreadful to be poor!" sighed Meg, looking down at her old dress. "I don’t think it’s fair for some girls to have plenty of pretty things, and other girls nothing at all," added little Amy, with an injured sniff.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · Mrs. Rachel Lynde Is Surprised',
        paragraphs: [
          'Mrs. Rachel Lynde lived just where the Avonlea main road dipped down into a little hollow, fringed with alders and ladies’ eardrops and traversed by a brook that had its source away back in the woods of the old Cuthbert place.'
        ]
      }
    ]
  },
  {
    id: 'Health', rank: '#17', name: 'Health', badge: '1.0% • 3.6h/wk', swatch: 'linear-gradient(135deg, #166534, #052e16)',
    paidTitle: 'The Science of Being Well (1910 PDF)', paidAuthor: 'Wallace D. Wattles', paidPrice: '$9.99',
    freeTitle: 'Notes on Nursing & Health (PDF)', freeAuthor: 'Florence Nightingale (1859)',
    paidChapters: [
      {
        title: 'Chapter I · The Principle of Health',
        paragraphs: [
          'In the personal application of the Principle of Health, the fundamentals of vital energy are poise of mind, deep rhythmic breathing,wholesome nourishment, and restful sleep free from anxiety.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · Ventilation, Light & Restoration',
        paragraphs: [
          'The very first canon of health is to keep the air within as pure as the air without, and to welcome direct sunlight as a purifier and restorative of human vitality.'
        ]
      }
    ]
  },
  {
    id: 'Career', rank: '#18', name: 'Career', badge: '0.9% • 3.9h/wk', swatch: 'linear-gradient(135deg, #0284c7, #075985)',
    paidTitle: 'Acres of Diamonds (1890 PDF)', paidAuthor: 'Russell H. Conwell', paidPrice: '$8.99',
    freeTitle: 'Self-Reliance & Essays (PDF)', freeAuthor: 'Ralph Waldo Emerson (1841)',
    paidChapters: [
      {
        title: 'Part I · Opportunity Where You Stand',
        paragraphs: [
          'Ali Hafed owned a magnificent farm with orchards, grain fields, and gardens; yet when he heard of diamonds in distant lands, he sold his farm to wander the world in vain—while the man who bought his farm discovered the great Golconda diamond mines right in his own garden brook.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Essay I · Self-Reliance',
        paragraphs: [
          'There is a time in every man’s education when he arrives at the conviction that envy is ignorance; that imitation is suicide; that he must take himself for better, for worse, as his portion; that though the wide universe is full of good, no kernel of nourishing corn can come to him but through his toil bestowed on that plot of ground which is given to him to till.',
          'Trust thyself: every heart vibrates to that iron string. Accept the place the divine providence has found for you, the society of your contemporaries, the connection of events.'
        ]
      }
    ]
  },
  {
    id: 'Horror', rank: '#19', name: 'Horror', badge: '0.8% • 5.0h/wk', swatch: 'linear-gradient(135deg, #4c0519, #1f2937)',
    paidTitle: 'Dracula (1897 Unabridged PDF)', paidAuthor: 'Bram Stoker', paidPrice: '$10.99',
    freeTitle: 'Frankenstein; or, The Modern Prometheus (PDF)', freeAuthor: 'Mary Shelley (1818)',
    paidChapters: [
      {
        title: 'Chapter I · Jonathan Harker’s Journal',
        paragraphs: [
          '3 May. Bistritz.—Left Munich at 8:35 P. M., on 1st May, arriving at Vienna early next morning; should have arrived at 6:46, but train was an hour late. Buda-Pesth seems a wonderful place, from the glimpse which I got of it from the train and the little I could walk through the streets. The impression I had was that we were leaving the West and entering the East.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Letter I · To Mrs. Saville, England',
        paragraphs: [
          'You will rejoice to hear that no disaster has accompanied the commencement of an enterprise which you have regarded with such evil forebodings. I arrived here yesterday, and my first task is to assure my dear sister of my welfare and increasing confidence in the success of my undertaking.'
        ]
      }
    ]
  },
  {
    id: 'Philosophy', rank: '#20', name: 'Philosophy', badge: '0.7% • 3.8h/wk', swatch: 'linear-gradient(135deg, #78552b, #1a1209)',
    paidTitle: 'Letters from a Stoic (Epistulae PDF)', paidAuthor: 'Seneca', paidPrice: '$11.50',
    freeTitle: 'Meditations (George Long Translation PDF)', freeAuthor: 'Marcus Aurelius',
    paidChapters: [
      {
        title: 'Letter I · On Saving Time',
        paragraphs: [
          'Continue to act thus, my dear Lucilius—set yourself free for your own sake; gather and save your time, which till lately has been forced from you, or filched away, or has merely slipped from your hands. Make yourself believe the truth of my words—that certain moments are torn from us, that some are gently removed, and that others glide beyond our reach.',
          'Nothing, Lucilius, is ours, except time. We were entrusted by nature with the ownership of this single thing, so fleeting and slippery that anyone who will can oust us from possession.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Book IV · The Inner Citadel',
        paragraphs: [
          'Men seek retreats for themselves, houses in the country, sea-shores, and mountains; and thou too art wont to desire such things very much. But this is altogether a mark of the most common sort of men, for it is in thy power whenever thou shalt choose to retire into thyself.',
          'For nowhere either with more quiet or more freedom from trouble does a man retire than into his own soul, particularly when he has within him such thoughts that by looking into them he is immediately in perfect tranquility; and I affirm that tranquility is nothing else than the good ordering of the mind.',
          'Constantly then give to thyself this retreat, and renew thyself; and let thy principles be brief and fundamental, which, as soon as thou shalt recur to them, will be sufficient to cleanse the soul completely.'
        ]
      }
    ]
  },
  {
    id: 'Regional', rank: '#21', name: 'Regional', badge: '0.7% • 4.6h/wk', swatch: 'linear-gradient(135deg, #b91c1c, #7f1d1d)',
    paidTitle: 'The Home and the World · Ghare Baire (PDF)', paidAuthor: 'Rabindranath Tagore (1916)', paidPrice: '$10.50',
    freeTitle: 'The Hungry Stones & Kabuliwala (PDF)', freeAuthor: 'Rabindranath Tagore (1916)',
    paidChapters: [
      {
        title: 'Chapter I · Bimala’s Story',
        paragraphs: [
          'Mother, to-day there comes back to my mind the vermilion mark at the parting of your hair, the sari which you used to wear, with its wide red border, and those wonderful eyes of yours, full of depth and peace. They came at the start of my life’s journey, like the dawn flooding the sky with light.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Story I · The Cabuliwallah (Kabuliwala)',
        paragraphs: [
          'My five years’ old daughter Mini cannot live without chattering. I really believe that in all her life she has not wasted a minute in silence. Her mother is often vexed at this, and would stop her prattle, but I would not. To see Mini quiet is unnatural, and I cannot bear it long. And so my own talk with her is always lively.'
        ]
      }
    ]
  },
  {
    id: 'Law', rank: '#22', name: 'Law', badge: '0.6% • 4.4h/wk', swatch: 'linear-gradient(135deg, #1e293b, #0f172a)',
    paidTitle: 'The Common Law (1881 Classic PDF)', paidAuthor: 'Oliver Wendell Holmes Jr.', paidPrice: '$12.99',
    freeTitle: 'On Liberty (PDF)', freeAuthor: 'John Stuart Mill (1859)',
    paidChapters: [
      {
        title: 'Lecture I · Early Forms of Liability',
        paragraphs: [
          'The object of this book is to present a general view of the Common Law. To accomplish the task, other tools are needed besides logic. It is something to show that the consistency of a system requires a particular result, but it is not all. The life of the law has not been logic: it has been experience.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · Introductory on Civil Liberty',
        paragraphs: [
          'The subject of this Essay is not the so-called Liberty of the Will, so unfortunately opposed to the misnamed doctrine of Philosophical Necessity; but Civil, or Social Liberty: the nature and limits of the power which can be legitimately exercised by society over the individual.'
        ]
      }
    ]
  },
  {
    id: 'Poetry', rank: '#23', name: 'Poetry', badge: '0.5% • 2.8h/wk', swatch: 'linear-gradient(135deg, #86198f, #4a044e)',
    paidTitle: 'Leaves of Grass (1855 Original PDF)', paidAuthor: 'Walt Whitman', paidPrice: '$9.50',
    freeTitle: 'Gitanjali · Song Offerings (1912 Nobel PDF)', freeAuthor: 'Rabindranath Tagore',
    paidChapters: [
      {
        title: 'Song of Myself',
        paragraphs: [
          'I celebrate myself, and sing myself, And what I assume you shall assume, For every atom belonging to me as good belongs to you. I loafe and invite my soul, I lean and loafe at my ease observing a spear of summer grass.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Verse XXXV · Where the Mind Is Without Fear',
        paragraphs: [
          'Where the mind is without fear and the head is held high; Where knowledge is free; Where the world has not been broken up into fragments by narrow domestic walls; Where words come out from the depth of truth; Where tireless striving stretches its arms towards perfection; Where the clear stream of reason has not lost its way into the dreary desert sand of dead habit; Where the mind is led forward by thee into ever-widening thought and action—Into that heaven of freedom, my Father, let my country awake.'
        ]
      }
    ]
  },
  {
    id: 'Design', rank: '#24', name: 'Design', badge: '0.4% • 3.5h/wk', swatch: 'linear-gradient(135deg, #3b3166, #0e0c1a)',
    paidTitle: 'The Ten Books on Architecture (PDF)', paidAuthor: 'Vitruvius', paidPrice: '$12.00',
    freeTitle: 'The Seven Lamps of Architecture (PDF)', freeAuthor: 'John Ruskin (1849)',
    paidChapters: [
      {
        title: 'Book I · The Fundamental Principles of Architecture',
        paragraphs: [
          'Architecture depends on Order, Arrangement, Eurythmy, Symmetry, Propriety, and Economy. All structures must be built with due reference to durability, convenience, and beauty—Firmitas, Utilitas, Venustas.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · The Lamp of Sacrifice & Truth',
        paragraphs: [
          'Architecture is the art which so disposes and adorns the edifices raised by man, for whatsoever uses, that the sight of them may contribute to his mental health, power, and pleasure.'
        ]
      }
    ]
  },
  {
    id: 'Parenting', rank: '#25', name: 'Parenting', badge: '0.3% • 3.2h/wk', swatch: 'linear-gradient(135deg, #0d9488, #134e4a)',
    paidTitle: 'The Montessori Method (1912 PDF)', paidAuthor: 'Dr. Maria Montessori', paidPrice: '$11.00',
    freeTitle: 'Emile, or On Education (PDF)', freeAuthor: 'Jean-Jacques Rousseau (1762)',
    paidChapters: [
      {
        title: 'Chapter I · A Critical Consideration of the New Pedagogy',
        paragraphs: [
          'The child who is free to explore prepared materials with their own hands develops spontaneous concentration, joy in order, and inner discipline far superior to external coercion.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Book I · Natural Curiosity & Growth',
        paragraphs: [
          'Nature wants children to be children before they are men. If we deliberately pervert this order, we shall get premature fruits which are neither ripe nor well-flavored.'
        ]
      }
    ]
  },
  {
    id: 'Science', rank: '#26', name: 'Science', badge: '0.3% • 4.0h/wk', swatch: 'linear-gradient(135deg, #1e40af, #172554)',
    paidTitle: 'Relativity: The Special and General Theory (PDF)', paidAuthor: 'Albert Einstein (1916)', paidPrice: '$12.99',
    freeTitle: 'On the Origin of Species (PDF)', freeAuthor: 'Charles Darwin (1859)',
    paidChapters: [
      {
        title: 'Part I · The Special Theory of Relativity',
        paragraphs: [
          'The present book is intended, as far as possible, to give an exact insight into the theory of Relativity to those readers who, from a general scientific and philosophical point of view, are interested in the theory, but who are not conversant with the mathematical apparatus of theoretical physics.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · Variation and Natural Selection',
        paragraphs: [
          'When on board H.M.S. Beagle, as naturalist, I was much struck with certain facts in the distribution of the inhabitants of South America, and in the geological relations of the present to the past inhabitants of that continent. There is grandeur in this view of life, with its several powers, having been originally breathed into a few forms or into one.'
        ]
      }
    ]
  },
  {
    id: 'Travel', rank: '#27', name: 'Travel', badge: '0.2% • 2.9h/wk', swatch: 'linear-gradient(135deg, #ca8a04, #713f12)',
    paidTitle: 'The Travels of Marco Polo (PDF)', paidAuthor: 'Marco Polo & Rustichello', paidPrice: '$10.99',
    freeTitle: 'Around the World in Eighty Days (PDF)', freeAuthor: 'Jules Verne (1872)',
    paidChapters: [
      {
        title: 'Prologue · Emperors and Kings of the East',
        paragraphs: [
          'Great Princes, Emperors, and Kings, Dukes and Marquises, Counts, Knights, and Burgesses! and People of all degrees who desire to get knowledge of the various races of mankind and of the diversities of the sundry regions of the World, take this Book and cause it to be read to you.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · In Which Phileas Fogg and Passepartout Accept Each Other',
        paragraphs: [
          'Mr. Phileas Fogg lived, in 1872, at No. 7, Saville Row, Burlington Gardens, the house in which Sheridan died in 1814. He was one of the most noticeable members of the Reform Club, though he seemed always to avoid attracting attention.'
        ]
      }
    ]
  },
  {
    id: 'Children', rank: '#28', name: 'Children', badge: '0.2% • 3.4h/wk', swatch: 'linear-gradient(135deg, #ea580c, #9a3412)',
    paidTitle: 'The Jungle Book (1894 Complete PDF)', paidAuthor: 'Rudyard Kipling', paidPrice: '$9.50',
    freeTitle: 'Alice’s Adventures in Wonderland (PDF)', freeAuthor: 'Lewis Carroll (1865)',
    paidChapters: [
      {
        title: 'Chapter I · Mowgli’s Brothers',
        paragraphs: [
          'It was seven o’clock of a very warm evening in the Seeonee hills when Father Wolf woke up from his day’s rest, scratched himself, yawned, and spread out his paws one after the other to get rid of the sleepy feeling in their tips.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Chapter I · Down the Rabbit-Hole',
        paragraphs: [
          'Alice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do: once or twice she had peeped into the book her sister was reading, but it had no pictures or conversations in it, "and what is the use of a book," thought Alice "without pictures or conversations?"'
        ]
      }
    ]
  },
  {
    id: 'Cinema', rank: '#29', name: 'Cinema', badge: '0.1% • 3.1h/wk', swatch: 'linear-gradient(135deg, #52525b, #18181b)',
    paidTitle: 'Hamlet & Macbeth · Folio Plays (PDF)', paidAuthor: 'William Shakespeare', paidPrice: '$9.99',
    freeTitle: 'The Importance of Being Earnest (PDF)', freeAuthor: 'Oscar Wilde (1895)',
    paidChapters: [
      {
        title: 'Act III · Elsinore Castle',
        paragraphs: [
          'To be, or not to be, that is the question: Whether ’tis nobler in the mind to suffer The slings and arrows of outrageous fortune, Or to take arms against a sea of troubles, And by opposing end them.'
        ]
      }
    ],
    freeChapters: [
      {
        title: 'Act I · Algernon Moncrieff’s Flat in Half-Moon Street',
        paragraphs: [
          'Morning-room in Algernon’s flat in Half-Moon Street. The room is luxuriously and artistically furnished. The sound of a piano is heard in the adjoining room. "The truth is rarely pure and never simple. Modern life would be very tedious if it were either, and modern literature a complete impossibility!"'
        ]
      }
    ]
  }
];

export function buildCompleteLibraryCatalog() {
  const catalog = [];
  const rankedCategories = TOP_30_CATEGORIES_CATALOG.filter(c => c.rank.startsWith('#'));
  const fullBundle = (typeof window !== 'undefined' && (window.FULL_BOOK_CHAPTERS || window.FULL_CATALOG_BUNDLE || window.LIREA_FULL_BOOK_TEXTS))
    ? (window.FULL_BOOK_CHAPTERS || window.FULL_CATALOG_BUNDLE || window.LIREA_FULL_BOOK_TEXTS)
    : {};
  const catById = {};
  rankedCategories.forEach(c => { catById[c.id] = c; });

  // Place former Exam Prep books (book-paid-1 & book-free-1) into Career and Psychology categories
  const careerCat = catById['Career'] || rankedCategories[0];
  const psychCat = catById['Psychology'] || rankedCategories[0];

  const paid1FallbackChaps = [
    {
      title: 'Chapter I · Acquiring Confidence Before an Audience',
      paragraphs: [
        'There is a strange sensation often experienced in the presence of an audience. It may proceed from gaze-shyness, from fear of criticism, or from the novelty of the situation, yet the surest remedy is thorough preparation and repeated practice.',
        'Do not be disheartened if your knees tremble during your first three attempts. Cicero himself confessed that he turned pale and trembled in every limb at the beginning of a speech. Confidence is not an inborn gift; it is an acquired habit of mind.',
        'Absorb yourself completely in your subject. When a speaker cares deeply about the truth of the message, self-consciousness evaporates and the voice naturally assumes authority and warmth.',
        'Never memorize word for word unless the occasion strictly demands it. Instead, master the sequence of your ideas so clearly that your mind moves from pillar to pillar with natural ease and conviction.'
      ]
    }
  ];

  const free1FallbackChaps = [
    {
      title: 'Chapter I · Human Analysis & Observation',
      paragraphs: [
        'Every human being carries the record of their dominant habits, temperament, and inclinations in their posture, expression, and manner of speech. Learning to read these signs with accuracy is the foundation of practical psychology.',
        'Before attempting to persuade or collaborate with others, observe what naturally commands their attention—whether practical action, intellectual structure, social harmony, or creative vitality.',
        'True understanding removes friction from human intercourse and replaces snap judgments with patient, systematic observation.'
      ]
    }
  ];

  catalog.push({
    id: 'book-focus-architecture',
    title: 'The Attention Advantage: Reclaim Your Focus • Master Your Mind • Build a Better You',
    author: 'Shivam Thapliyal (Inspired by Dr. Sahar Yousef)',
    format: 'Interactive Master Edition',
    category: 'Psychology',
    rankBadge: '★ PREMIER EDITION',
    tier: 'free',
    price: 'FREE',
    customCoverUrl: 'covers/book-focus-architecture.jpg?v=5',
    coverGradient: 'linear-gradient(135deg, #09203f 0%, #1e3c72 50%, #2a5298 100%)',
    pdfUrl: 'The_Attention_Advantage_Dr_Sahar_Yousef.pdf',
    chapters: (fullBundle['book-focus-architecture'] && Array.isArray(fullBundle['book-focus-architecture'].chapters))
      ? fullBundle['book-focus-architecture'].chapters
      : [],
    _fullLoaded: Boolean(fullBundle['book-focus-architecture'])
  });

  catalog.push({
    id: 'book-paid-1',
    title: 'The Art of Public Speaking (Annotated PDF)',
    author: 'Dale Carnegie (1915)',
    format: 'PDF',
    category: 'Career',
    rankBadge: careerCat.rank,
    tier: 'free',
    price: 'FREE',
    coverGradient: careerCat.swatch,
    chapters: (fullBundle['book-paid-1'] && Array.isArray(fullBundle['book-paid-1'].chapters) && fullBundle['book-paid-1'].chapters.length > 0)
      ? fullBundle['book-paid-1'].chapters
      : paid1FallbackChaps,
    _fullLoaded: Boolean(fullBundle['book-paid-1'])
  });

  catalog.push({
    id: 'book-free-1',
    title: 'How to Analyze People on Sight (PDF)',
    author: 'Elsie Lincoln Benedict (1921)',
    format: 'PDF',
    category: 'Psychology',
    rankBadge: psychCat.rank,
    tier: 'free',
    price: 'FREE',
    coverGradient: psychCat.swatch,
    chapters: (fullBundle['book-free-1'] && Array.isArray(fullBundle['book-free-1'].chapters) && fullBundle['book-free-1'].chapters.length > 0)
      ? fullBundle['book-free-1'].chapters
      : free1FallbackChaps,
    _fullLoaded: Boolean(fullBundle['book-free-1'])
  });

  rankedCategories.forEach((cat, idx) => {
    const paidId = `book-paid-${idx + 2}`;
    const freeId = `book-free-${idx + 2}`;

    const fullPaidChaps = fullBundle[paidId] && Array.isArray(fullBundle[paidId].chapters) && fullBundle[paidId].chapters.length > 0
      ? fullBundle[paidId].chapters
      : cat.paidChapters;

    const fullFreeChaps = fullBundle[freeId] && Array.isArray(fullBundle[freeId].chapters) && fullBundle[freeId].chapters.length > 0
      ? fullBundle[freeId].chapters
      : cat.freeChapters;

    catalog.push({
      id: paidId,
      title: cat.paidTitle,
      author: cat.paidAuthor,
      format: 'PDF',
      category: cat.id,
      rankBadge: cat.rank,
      tier: 'free',
      price: 'FREE',
      coverGradient: cat.swatch,
      chapters: fullPaidChaps,
      _fullLoaded: Boolean(fullBundle[paidId])
    });

    catalog.push({
      id: freeId,
      title: cat.freeTitle,
      author: cat.freeAuthor,
      format: 'PDF',
      category: cat.id,
      rankBadge: cat.rank,
      tier: 'free',
      price: 'FREE',
      coverGradient: cat.swatch,
      chapters: fullFreeChaps,
      _fullLoaded: Boolean(fullBundle[freeId])
    });
  });

  // Append additional trending, 100% legal public-domain books (Free & Paid catalog expansion)
  const trendingExtra = (typeof window !== 'undefined' && Array.isArray(window.TRENDING_100_BOOKS))
    ? window.TRENDING_100_BOOKS
    : [];

  trendingExtra.forEach((item) => {
    if (!item || !item.id) return;
    const resolvedCategory = (!item.category || item.category === 'Exam Prep') ? 'Self-Help' : item.category;
    const catMatch = catById[resolvedCategory] || rankedCategories[0];
    const bundledChaps = fullBundle[item.id] && Array.isArray(fullBundle[item.id].chapters) && fullBundle[item.id].chapters.length > 0
      ? fullBundle[item.id].chapters
      : (Array.isArray(item.chapters) && item.chapters.length > 0 ? item.chapters : catMatch.freeChapters);

    const isPaidTier = item.tier === 'paid';
    catalog.push({
      id: item.id,
      gId: item.gId,
      year: item.year,
      title: item.title,
      author: item.author || item.cleanAuthor || 'Classic Author',
      format: 'PDF',
      category: catMatch.id,
      rankBadge: item.rankBadge || catMatch.rank,
      tier: isPaidTier ? 'paid' : 'free',
      price: item.price || (isPaidTier ? '$14.99' : 'FREE'),
      coverGradient: catMatch ? catMatch.swatch : 'linear-gradient(135deg, #1d4e5f, #0b161e)',
      chapters: bundledChaps,
      _fullLoaded: Boolean(fullBundle[item.id] && !fullBundle[item.id].isPreview)
    });
  });

  return catalog;
}
