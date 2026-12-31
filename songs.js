'use strict';

const SONGS = [
  {
    name: 'Twinkle Twinkle',
    phrases: [
      { text: 'wwiill ', notes: [0, 0, 7, 7, 9, 9, 7], beats: [1, 1, 1, 1, 1, 1, 2] },
      { text: 'nneeww ', notes: [5, 5, 4, 4, 2, 2, 0], beats: [1, 1, 1, 1, 1, 1, 2] },
      { text: 'lliiffe', notes: [7, 7, 5, 5, 4, 4, 2], beats: [1, 1, 1, 1, 1, 1, 2] },
    ],
  },
  {
    name: 'Happy Birthday',
    phrases: [
      { text: 'tthat ', notes: [-5, -5, -3, -5, 0, -1], beats: [1, 1, 1, 1, 1, 2] },
      { text: 'tthat ', notes: [-5, -5, -3, -5, 2, 0], beats: [1, 1, 1, 1, 1, 2] },
      { text: 'ffound ', notes: [-5, -5, 7, 4, 0, -1, -3], beats: [1, 1, 1, 1, 1, 1, 2] },
      { text: 'mmusic', notes: [5, 5, 4, 0, 2, 0], beats: [1, 1, 1, 1, 1, 2] },
    ],
  },
  {
    name: 'Jingle Bells',
    phrases: [
      { text: 'ttttttthat ', notes: [4, 4, 4, 4, 4, 4, 4, 7, 0, 2, 4], beats: [1, 1, 2, 1, 1, 2, 1, 1, 1, 1, 4] },
      { text: 'ooooof ', notes: [5, 5, 5, 5, 5, 4, 4], beats: [1, 1, 1, 1, 1, 1, 1] },
      { text: 'ootther', notes: [4, 4, 2, 2, 4, 2, 7], beats: [1, 1, 1, 1, 1, 2, 2] },
    ],
  },
  {
    name: 'Mary Had a Little Lamb',
    phrases: [
      { text: 'powerr ', notes: [4, 2, 0, 2, 4, 4, 4], beats: [1, 1, 1, 1, 1, 1, 2] },
      { text: 'wwwho ', notes: [2, 2, 2, 4, 7, 7], beats: [1, 1, 2, 1, 1, 2] },
      { text: 'instiiiittute', notes: [4, 2, 0, 2, 4, 4, 4, 4, 2, 2, 4, 2, 0], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 4] },
    ],
  },
  {
    name: 'Ode to Joy',
    phrases: [
      { text: 'aaboout ', notes: [4, 4, 5, 7, 7, 5, 4, 2], beats: [1, 1, 1, 1, 1, 1, 1, 1] },
      { text: 'tthiis ', notes: [0, 0, 2, 4, 4, 2, 2], beats: [1, 1, 1, 1, 1, 1, 2] },
      { text: 'aaboutt', notes: [0, 0, 2, 4, 2, 0, 0], beats: [1, 1, 1, 1, 1, 1, 2] },
    ],
  },
  {
    name: 'Deck the Halls (fa la la)',
    phrases: [
      { text: 'lingerie', notes: [7, 5, 4, 2, 0, 2, 4, 0], beats: [1, 1, 1, 1, 1, 1, 1, 1] },
      { text: ' computer', notes: [2, 4, 5, 2, 4, 2, 0, -1, 0], beats: [1, 1, 1, 1, 1, 1, 1, 1, 2] },
    ],
  },
  {
    name: 'Frere Jacques',
    phrases: [
      { text: 'seleect ', notes: [0, 2, 4, 0, 0, 2, 4, 0], beats: [1, 1, 1, 1, 1, 1, 1, 1] },
      { text: 'which ', notes: [4, 5, 7, 4, 5, 7], beats: [1, 1, 2, 1, 1, 2] },
      { text: 'more around ', notes: [7, 9, 7, 5, 4, 0, 7, 9, 7, 5, 4, 0], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1] },
      { text: 'othher', notes: [0, -5, 0, 0, -5, 0], beats: [1, 1, 2, 1, 1, 2] },
    ],
  },
  {
    name: 'Row Row Row Your Boat',
    phrases: [
      { text: 'ttto ', notes: [0, 0, 0, 2, 4], beats: [1, 1, 1, 1, 2] },
      { text: 'help ', notes: [4, 2, 4, 5, 7], beats: [1, 1, 1, 1, 2] },
      { text: 'llliiifffee ', notes: [12, 12, 12, 7, 7, 7, 4, 4, 4, 0, 0, 0], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1] },
      { text: 'index', notes: [7, 5, 4, 2, 0], beats: [1, 1, 1, 1, 2] },
    ],
  },
  {
    name: 'London Bridge',
    phrases: [
      { text: 'county ', notes: [7, 9, 7, 5, 4, 5, 7], beats: [1, 1, 1, 1, 1, 1, 2] },
      { text: 'which ', notes: [2, 4, 5, 4, 5, 7], beats: [1, 1, 2, 1, 1, 2] },
      { text: 'county ', notes: [7, 9, 7, 5, 4, 5, 7], beats: [1, 1, 1, 1, 1, 1, 2] },
      { text: 'more', notes: [2, 7, 4, 0], beats: [2, 2, 1, 2] },
    ],
  },
  {
    name: 'Old MacDonald',
    phrases: [
      { text: 'wwwass ', notes: [7, 7, 7, 2, 4, 4, 2], beats: [1, 1, 1, 1, 1, 1, 2] },
      { text: 'ooff ', notes: [11, 11, 9, 9, 7], beats: [1, 1, 1, 1, 2] },
      { text: 'thhhatt ', notes: [2, 7, 7, 7, 2, 4, 4, 2], beats: [1, 1, 1, 1, 1, 1, 1, 2] },
      { text: 'nneew', notes: [11, 11, 9, 9, 7], beats: [1, 1, 1, 1, 2] },
    ],
  },
  {
    name: 'Yankee Doodle',
    phrases: [
      { text: 'sshould ', notes: [0, 0, 2, 4, 0, 4, 2, -5], beats: [1, 1, 1, 1, 1, 1, 1, 1] },
      { text: 'tthis ', notes: [0, 0, 2, 4, 0, -1], beats: [1, 1, 1, 1, 2, 2] },
      { text: 'sshop libertyy', notes: [0, 0, 2, 4, 5, 4, 2, 0, -1, -5, -3, -1, 0, 0], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2] },
    ],
  },
  {
    name: 'Oh! Susanna',
    phrases: [
      { text: 'shopp pictuure ', notes: [0, 2, 4, 7, 7, 9, 7, 4, 0, 2, 4, 4, 2, 0, 2], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2] },
      { text: 'shopp pictuurre', notes: [0, 2, 4, 7, 7, 9, 7, 4, 0, 2, 4, 4, 2, 2, 0], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2] },
    ],
  },
  {
    name: 'Amazing Grace',
    phrases: [
      { text: 'thinking ', notes: [2, 7, 11, 7, 11, 9, 7, 4, 2], beats: [1, 2, 1, 1, 2, 1, 2, 1, 2] },
      { text: 'another', notes: [2, 7, 11, 7, 11, 9, 14], beats: [1, 2, 1, 1, 2, 1, 3] },
      { text: ' present ', notes: [11, 14, 11, 7, 2, 4, 7, 4, 2], beats: [1, 2, 1, 1, 2, 1, 2, 1, 2] },
      { text: 'science', notes: [2, 7, 11, 7, 11, 9, 7], beats: [1, 2, 1, 1, 2, 1, 3] },
    ],
  },
  {
    name: 'When the Saints Go Marching In',
    phrases: [
      { text: 'who ', notes: [0, 4, 5, 7], beats: [1, 1, 1, 4] },
      { text: 'shop', notes: [0, 4, 5, 7], beats: [1, 1, 1, 4] },
      { text: ' number ', notes: [0, 4, 5, 7, 4, 0, 4, 2], beats: [1, 1, 1, 2, 2, 2, 2, 3] },
      { text: 'rressullt', notes: [4, 4, 2, 0, 0, 4, 7, 7, 5], beats: [1, 1, 1, 1, 1, 1, 1, 1, 3] },
    ],
  },
  {
    name: 'Auld Lang Syne',
    phrases: [
      { text: 'nuuumber ', notes: [0, 5, 5, 5, 9, 7, 5, 7, 9], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1] },
      { text: 'wwho ', notes: [5, 5, 9, 12, 14], beats: [1, 1, 1, 1, 3] },
      { text: 'liccense ', notes: [14, 12, 9, 9, 5, 7, 5, 7, 9], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1] },
      { text: 'liist', notes: [5, 2, 2, 0, 5], beats: [1, 1, 1, 1, 3] },
    ],
  },
  {
    name: 'Brahms Lullaby',
    phrases: [
      { text: 'tthee ', notes: [4, 4, 7, 4, 4, 7], beats: [1, 1, 3, 1, 1, 3] },
      { text: 'aboutt ', notes: [4, 7, 12, 11, 9, 9, 7], beats: [1, 1, 2, 1, 1, 1, 1] },
      { text: 'seleect', notes: [2, 4, 5, 2, 2, 4, 5], beats: [1, 1, 2, 1, 1, 1, 2] },
      { text: ' direct', notes: [2, 5, 11, 9, 7, 11, 12], beats: [1, 1, 1, 1, 1, 1, 3] },
    ],
  },
  {
    name: 'Eine kleine Nachtmusik',
    phrases: [
      { text: 'february ', notes: [7, 2, 7, 2, 7, 2, 7, 11, 14], beats: [1, 1, 1, 1, 1, 1, 1, 1, 2] },
      { text: 'candidate', notes: [12, 9, 12, 9, 12, 9, 6, 9, 2], beats: [1, 1, 1, 1, 1, 1, 1, 1, 2] },
    ],
  },
  {
    name: 'Pachelbel Canon',
    phrases: [
      { text: 'outreach', notes: [18, 16, 14, 13, 11, 9, 11, 13], beats: [1, 1, 1, 1, 1, 1, 1, 1] },
      { text: ' kingdom', notes: [14, 13, 11, 9, 7, 6, 7, 4], beats: [1, 1, 1, 1, 1, 1, 1, 1] },
    ],
  },
  {
    name: 'La Cucaracha',
    phrases: [
      { text: 'ttto ', notes: [0, 0, 0, 5, 9], beats: [1, 1, 1, 1, 2] },
      { text: 'ttto ', notes: [0, 0, 0, 5, 9], beats: [1, 1, 1, 1, 2] },
      { text: 'lliiffe', notes: [5, 5, 4, 4, 2, 2, 0], beats: [1, 1, 1, 1, 1, 1, 2] },
    ],
  },
  {
    name: 'Scarborough Fair',
    phrases: [
      { text: 'tthheir ', notes: [2, 2, 9, 9, 4, 5, 4, 2], beats: [2, 1, 2, 1, 1, 1, 1, 3] },
      { text: 'thursday', notes: [9, 12, 14, 12, 9, 11, 7, 9], beats: [2, 1, 2, 1, 1, 1, 1, 3] },
    ],
  },
  {
    name: 'Drunken Sailor',
    phrases: [
      { text: 'wwwwwwwas ', notes: [9, 9, 9, 9, 9, 9, 9, 2, 5, 9], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 2] },
      { text: 'wwwwwwwas ', notes: [7, 7, 7, 7, 7, 7, 7, 0, 4, 7], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 2] },
      { text: 'wwwwwwwho ', notes: [9, 9, 9, 9, 9, 9, 9, 11, 12, 14], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 2] },
      { text: 'indexx', notes: [12, 9, 7, 4, 2, 2], beats: [1, 1, 1, 1, 1, 2] },
    ],
  },
  {
    name: 'Korobeiniki (Tetris)',
    phrases: [
      { text: 'saturdaay learningg', notes: [16, 11, 12, 14, 12, 11, 9, 9, 12, 16, 14, 12, 11, 12, 14, 16, 12, 9, 9], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2] },
      { text: ' source leaarningg', notes: [14, 17, 21, 19, 17, 16, 12, 16, 14, 12, 11, 11, 12, 14, 16, 12, 9, 9], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2] },
    ],
  },
  {
    name: 'Little Fugue (BWV 578)',
    phrases: [
      { text: 'widespread ', notes: [7, 14, 10, 9, 7, 10, 9, 7, 6, 9, 2], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1] },
      { text: 'improvement jerusalem ', notes: [7, 2, 9, 2, 10, 9, 7, 9, 2, 7, 2, 7, 9, 2, 9, 10, 9, 7, 9, 2, 14, 12], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1] },
      { text: 'into below section interest ', notes: [10, 9, 7, 10, 9, 7, 6, 9, 7, 2, 7, 9, 10, 12, 14, 16, 17, 16, 14, 17, 16, 14, 13, 16, 14, 9, 14, 16], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1] },
      { text: 'mortgage everything economic district', notes: [17, 19, 17, 19, 21, 19, 21, 19, 21, 19, 21, 17, 19, 21, 19, 21, 22, 21, 19, 17, 16, 17, 21, 19, 21, 13, 21, 19, 21, 14, 21, 19, 21, 13, 21, 19, 21], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1] },
      { text: ' philosophy involved', notes: [17, 14, 13, 14, 19, 14, 13, 14, 21, 14, 13, 14, 19, 14, 13, 14, 17, 16, 14, 17], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1] },
    ],
  },
  {
    name: 'Symphony No. 40 (K. 550)',
    phrases: [
      { text: 'geeneeraall iinddex ', notes: [15, 14, 14, 15, 14, 14, 15, 14, 14, 22, 22, 21, 19, 19, 17, 15, 15, 14, 12, 12], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1] },
      { text: 'geeneeraall iinddex ', notes: [14, 12, 12, 14, 12, 12, 14, 12, 12, 21, 21, 19, 18, 18, 15, 14, 14, 12, 10, 10], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1] },
      { text: 'caanada reeference', notes: [22, 21, 21, 24, 18, 21, 19, 14, 22, 21, 21, 24, 18, 21, 19, 22, 21, 19], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1] },
      { text: ' used contract ', notes: [17, 15, 14, 18, 19, 21, 22, 24, 22, 21, 19, 18, 25, 26, 25], beats: [1, 1, 4, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 2] },
      { text: 'is softwaaree', notes: [26, 25, 26, 25, 26, 25, 26, 15, 14, 14, 15, 14, 14], beats: [1, 2, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1] },
      { text: ' ssoourrcee wwouuldd', notes: [15, 14, 14, 22, 22, 21, 19, 19, 17, 15, 15, 14, 12, 12, 17, 15, 15, 17, 15, 15], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1] },
    ],
  },
  {
    name: 'Greensleeves',
    phrases: [
      { text: 'action revoluution ', notes: [9, 12, 14, 16, 17, 16, 14, 11, 7, 9, 11, 12, 9, 9, 8, 9, 11, 8, 4], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2] },
      { text: 'serving voluntaryy', notes: [9, 12, 14, 16, 17, 16, 14, 7, 9, 11, 12, 11, 9, 8, 6, 8, 9, 9], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2] },
    ],
  },
  {
    name: 'Fur Elise',
    phrases: [
      { text: 'language ', notes: [16, 15, 16, 15, 16, 11, 14, 12, 9], beats: [1, 1, 1, 1, 1, 1, 1, 1, 2] },
      { text: 'who ', notes: [0, 4, 9, 11], beats: [1, 1, 1, 2] },
      { text: 'who ', notes: [4, 8, 11, 12], beats: [1, 1, 1, 2] },
      { text: 'statement ', notes: [4, 16, 15, 16, 15, 16, 11, 14, 12, 9], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 2] },
      { text: 'who ', notes: [0, 4, 9, 11], beats: [1, 1, 1, 2] },
      { text: 'more', notes: [4, 12, 11, 9], beats: [1, 1, 1, 2] },
    ],
  },
  {
    name: 'The Entertainer',
    phrases: [
      { text: 'security', notes: [2, 3, 4, 12, 4, 12, 4, 12], beats: [1, 1, 1, 1, 1, 1, 1, 3] },
      { text: ' chocolate', notes: [12, 14, 15, 16, 12, 14, 16, 11, 14, 12], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 2] },
    ],
  },
  {
    name: 'In the Hall of the Mountain King',
    phrases: [
      { text: 'action ', notes: [-1, 1, 2, 4, 6, 2, 6], beats: [1, 1, 1, 1, 1, 1, 2] },
      { text: 'of ', notes: [5, 1, 5], beats: [1, 1, 2] },
      { text: 'of ', notes: [4, 0, 4], beats: [1, 1, 2] },
      { text: 'shop military', notes: [-1, 1, 2, 4, 6, 2, 6, 11, 9, 6, 2, 6, 9], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2] },
    ],
  },
  {
    name: 'Sakura Sakura',
    phrases: [
      { text: 'tthee ', notes: [9, 9, 11, 9, 9, 11], beats: [1, 1, 2, 1, 1, 2] },
      { text: 'evidence', notes: [9, 11, 12, 11, 9, 11, 9, 5], beats: [1, 1, 1, 1, 1, 1, 1, 2] },
      { text: ' arouund', notes: [4, 0, 4, 5, 4, 4, 0, -1], beats: [1, 1, 1, 1, 1, 1, 1, 2] },
    ],
  },
];
