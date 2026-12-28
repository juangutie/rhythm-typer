'use strict';

const SONGS = [
  {
    name: 'Twinkle Twinkle',
    phrases: [
      { text: 'wwiill ', notes: [0, 0, 7, 7, 9, 9, 7] },
      { text: 'nneeww ', notes: [5, 5, 4, 4, 2, 2, 0] },
      { text: 'lliiffe', notes: [7, 7, 5, 5, 4, 4, 2] },
    ],
  },
  {
    name: 'Happy Birthday',
    phrases: [
      { text: 'tthat ', notes: [-5, -5, -3, -5, 0, -1] },
      { text: 'tthat ', notes: [-5, -5, -3, -5, 2, 0] },
      { text: 'ffound ', notes: [-5, -5, 7, 4, 0, -1, -3] },
      { text: 'mmusic', notes: [5, 5, 4, 0, 2, 0] },
    ],
  },
  {
    name: 'Jingle Bells',
    phrases: [
      { text: 'ttttttthat ', notes: [4, 4, 4, 4, 4, 4, 4, 7, 0, 2, 4] },
      { text: 'ooooof ', notes: [5, 5, 5, 5, 5, 4, 4] },
      { text: 'ootther', notes: [4, 4, 2, 2, 4, 2, 7] },
    ],
  },
  {
    name: 'Mary Had a Little Lamb',
    phrases: [
      { text: 'powerr ', notes: [4, 2, 0, 2, 4, 4, 4] },
      { text: 'wwwho ', notes: [2, 2, 2, 4, 7, 7] },
      { text: 'instiiiittute', notes: [4, 2, 0, 2, 4, 4, 4, 4, 2, 2, 4, 2, 0] },
    ],
  },
  {
    name: 'Ode to Joy',
    phrases: [
      { text: 'aaboout ', notes: [4, 4, 5, 7, 7, 5, 4, 2] },
      { text: 'tthiis ', notes: [0, 0, 2, 4, 4, 2, 2] },
      { text: 'aaboutt', notes: [0, 0, 2, 4, 2, 0, 0] },
    ],
  },
  {
    name: 'Deck the Halls (fa la la)',
    phrases: [
      { text: 'lingerie', notes: [7, 5, 4, 2, 0, 2, 4, 0] },
      { text: ' computer', notes: [2, 4, 5, 2, 4, 2, 0, -1, 0] },
    ],
  },
  {
    name: 'Frere Jacques',
    phrases: [
      { text: 'seleect ', notes: [0, 2, 4, 0, 0, 2, 4, 0] },
      { text: 'which ', notes: [4, 5, 7, 4, 5, 7] },
      { text: 'more around ', notes: [7, 9, 7, 5, 4, 0, 7, 9, 7, 5, 4, 0] },
      { text: 'othher', notes: [0, -5, 0, 0, -5, 0] },
    ],
  },
  {
    name: 'Row Row Row Your Boat',
    phrases: [
      { text: 'ttto ', notes: [0, 0, 0, 2, 4] },
      { text: 'help ', notes: [4, 2, 4, 5, 7] },
      { text: 'llliiifffee ', notes: [12, 12, 12, 7, 7, 7, 4, 4, 4, 0, 0, 0] },
      { text: 'index', notes: [7, 5, 4, 2, 0] },
    ],
  },
  {
    name: 'London Bridge',
    phrases: [
      { text: 'county ', notes: [7, 9, 7, 5, 4, 5, 7] },
      { text: 'which ', notes: [2, 4, 5, 4, 5, 7] },
      { text: 'county ', notes: [7, 9, 7, 5, 4, 5, 7] },
      { text: 'more', notes: [2, 7, 4, 0] },
    ],
  },
  {
    name: 'Old MacDonald',
    phrases: [
      { text: 'wwwass ', notes: [7, 7, 7, 2, 4, 4, 2] },
      { text: 'ooff ', notes: [11, 11, 9, 9, 7] },
      { text: 'thhhatt ', notes: [2, 7, 7, 7, 2, 4, 4, 2] },
      { text: 'nneew', notes: [11, 11, 9, 9, 7] },
    ],
  },
  {
    name: 'Yankee Doodle',
    phrases: [
      { text: 'sshould ', notes: [0, 0, 2, 4, 0, 4, 2, -5] },
      { text: 'tthis ', notes: [0, 0, 2, 4, 0, -1] },
      { text: 'sshop libertyy', notes: [0, 0, 2, 4, 5, 4, 2, 0, -1, -5, -3, -1, 0, 0] },
    ],
  },
  {
    name: 'Oh! Susanna',
    phrases: [
      { text: 'shopp pictuure ', notes: [0, 2, 4, 7, 7, 9, 7, 4, 0, 2, 4, 4, 2, 0, 2] },
      { text: 'shopp pictuurre', notes: [0, 2, 4, 7, 7, 9, 7, 4, 0, 2, 4, 4, 2, 2, 0] },
    ],
  },
  {
    name: 'Amazing Grace',
    phrases: [
      { text: 'thinking ', notes: [2, 7, 11, 7, 11, 9, 7, 4, 2] },
      { text: 'another', notes: [2, 7, 11, 7, 11, 9, 14] },
      { text: ' present ', notes: [11, 14, 11, 7, 2, 4, 7, 4, 2] },
      { text: 'science', notes: [2, 7, 11, 7, 11, 9, 7] },
    ],
  },
  {
    name: 'When the Saints Go Marching In',
    phrases: [
      { text: 'who ', notes: [0, 4, 5, 7] },
      { text: 'shop', notes: [0, 4, 5, 7] },
      { text: ' number ', notes: [0, 4, 5, 7, 4, 0, 4, 2] },
      { text: 'rressullt', notes: [4, 4, 2, 0, 0, 4, 7, 7, 5] },
    ],
  },
  {
    name: 'Auld Lang Syne',
    phrases: [
      { text: 'nuuumber ', notes: [0, 5, 5, 5, 9, 7, 5, 7, 9] },
      { text: 'wwho ', notes: [5, 5, 9, 12, 14] },
      { text: 'liccense ', notes: [14, 12, 9, 9, 5, 7, 5, 7, 9] },
      { text: 'liist', notes: [5, 2, 2, 0, 5] },
    ],
  },
  {
    name: 'Brahms Lullaby',
    phrases: [
      { text: 'tthee ', notes: [4, 4, 7, 4, 4, 7] },
      { text: 'aboutt ', notes: [4, 7, 12, 11, 9, 9, 7] },
      { text: 'seleect', notes: [2, 4, 5, 2, 2, 4, 5] },
      { text: ' direct', notes: [2, 5, 11, 9, 7, 11, 12] },
    ],
  },
  {
    name: 'Eine kleine Nachtmusik',
    phrases: [
      { text: 'february ', notes: [7, 2, 7, 2, 7, 2, 7, 11, 14] },
      { text: 'candidate', notes: [12, 9, 12, 9, 12, 9, 6, 9, 2] },
    ],
  },
  {
    name: 'Pachelbel Canon',
    phrases: [
      { text: 'outreach', notes: [18, 16, 14, 13, 11, 9, 11, 13] },
      { text: ' kingdom', notes: [14, 13, 11, 9, 7, 6, 7, 4] },
    ],
  },
  {
    name: 'La Cucaracha',
    phrases: [
      { text: 'ttto ', notes: [0, 0, 0, 5, 9] },
      { text: 'ttto ', notes: [0, 0, 0, 5, 9] },
      { text: 'lliiffe', notes: [5, 5, 4, 4, 2, 2, 0] },
    ],
  },
  {
    name: 'Scarborough Fair',
    phrases: [
      { text: 'tthheir ', notes: [2, 2, 9, 9, 4, 5, 4, 2] },
      { text: 'thursday', notes: [9, 12, 14, 12, 9, 11, 7, 9] },
    ],
  },
  {
    name: 'Drunken Sailor',
    phrases: [
      { text: 'wwwwwwwas ', notes: [9, 9, 9, 9, 9, 9, 9, 2, 5, 9] },
      { text: 'wwwwwwwas ', notes: [7, 7, 7, 7, 7, 7, 7, 0, 4, 7] },
      { text: 'wwwwwwwho ', notes: [9, 9, 9, 9, 9, 9, 9, 11, 12, 14] },
      { text: 'indexx', notes: [12, 9, 7, 4, 2, 2] },
    ],
  },
  {
    name: 'Korobeiniki (Tetris)',
    phrases: [
      { text: 'saturdaay learningg', notes: [16, 11, 12, 14, 12, 11, 9, 9, 12, 16, 14, 12, 11, 12, 14, 16, 12, 9, 9] },
      { text: ' source leaarningg', notes: [14, 17, 21, 19, 17, 16, 12, 16, 14, 12, 11, 11, 12, 14, 16, 12, 9, 9] },
    ],
  },
  {
    name: 'Greensleeves',
    phrases: [
      { text: 'action revoluution ', notes: [9, 12, 14, 16, 17, 16, 14, 11, 7, 9, 11, 12, 9, 9, 8, 9, 11, 8, 4] },
      { text: 'serving voluntaryy', notes: [9, 12, 14, 16, 17, 16, 14, 7, 9, 11, 12, 11, 9, 8, 6, 8, 9, 9] },
    ],
  },
  {
    name: 'Fur Elise',
    phrases: [
      { text: 'language ', notes: [16, 15, 16, 15, 16, 11, 14, 12, 9] },
      { text: 'who ', notes: [0, 4, 9, 11] },
      { text: 'who ', notes: [4, 8, 11, 12] },
      { text: 'statement ', notes: [4, 16, 15, 16, 15, 16, 11, 14, 12, 9] },
      { text: 'who ', notes: [0, 4, 9, 11] },
      { text: 'more', notes: [4, 12, 11, 9] },
    ],
  },
  {
    name: 'The Entertainer',
    phrases: [
      { text: 'security', notes: [2, 3, 4, 12, 4, 12, 4, 12] },
      { text: ' chocolate', notes: [12, 14, 15, 16, 12, 14, 16, 11, 14, 12] },
    ],
  },
  {
    name: 'In the Hall of the Mountain King',
    phrases: [
      { text: 'action ', notes: [-1, 1, 2, 4, 6, 2, 6] },
      { text: 'of ', notes: [5, 1, 5] },
      { text: 'of ', notes: [4, 0, 4] },
      { text: 'shop military', notes: [-1, 1, 2, 4, 6, 2, 6, 11, 9, 6, 2, 6, 9] },
    ],
  },
  {
    name: 'Boogie bass line',
    phrases: [
      { text: 'service ', notes: [-3, 1, 4, 6, 7, 6, 4, 1] },
      { text: 'service', notes: [2, 6, 9, 11, 12, 11, 9] },
    ],
  },
  {
    name: 'Minor pentatonic rock riff',
    phrases: [
      { text: 'setup ', notes: [4, 7, 9, 11, 14, 16] },
      { text: 'life ', notes: [14, 11, 9, 7, 4] },
      { text: 'cchange', notes: [4, 4, 7, 4, 9, 7, 4] },
    ],
  },
  {
    name: 'Blues scale lick',
    phrases: [
      { text: 'wed top', notes: [-3, 0, 2, 3, 4, 7, 9] },
      { text: ' lounge', notes: [9, 7, 4, 3, 2, 0, -3] },
    ],
  },
  {
    name: 'Sakura Sakura',
    phrases: [
      { text: 'tthee ', notes: [9, 9, 11, 9, 9, 11] },
      { text: 'evidence', notes: [9, 11, 12, 11, 9, 11, 9, 5] },
      { text: ' arouund', notes: [4, 0, 4, 5, 4, 4, 0, -1] },
    ],
  },
];
