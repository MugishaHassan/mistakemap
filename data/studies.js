'use strict'
// Numbers copied from two published studies. No data from MistakeMap is in this file.
;(root=>{const data={
 // K. Tatsuoka (1984), "Analysis of errors in fraction addition and subtraction problems", https://files.eric.ed.gov/fulltext/ED257665.pdf
 // 592 learners in grades 7 to 9 in the United States, 38 sums each. Table 3 gives the share of wrong answers, Table 4 how often each wrong rule was used.
 adding:{learners:592,sums:38,wrong:.3602,rules:{2:13,5:20,7:112,10:38,11:4234,12:138,14:5,15:216,17:96,18:28,19:4,21:32,23:20,25:18,26:33,27:8,28:20,31:34,32:46,33:71,37:71,38:18,39:4,40:7,41:1,42:60,43:35,45:66,46:12,47:21,48:65,49:7,50:17,51:4,53:8,54:73,55:7,56:16,57:7,58:59,59:18,60:1,62:7,63:16,64:35,65:11,66:9,67:258},
  // Which of those rules are the same as ours. 67 is rule 11 after a mixed number has been changed. 12, 62 and 64 choose one of the two bottom numbers.
  ours:{across:[11,67],tops:[15,17],keep:[12,62,64],double:[26]}},
 // J. González-Forte, C. Fernández, J. Van Hoof and W. Van Dooren (2022), "Incorrect ways of thinking about the size of fractions", https://doi.org/10.1007/s10763-022-10338-7
 // 52 pupils in grade 7 in Spain, sorted by a paper test, then interviewed three months later: [talked to, explained it the way their answers had shown].
 comparing:{right:[15,13],whole:[15,11],gap:[14,9],small:[8,6]}
}
if(typeof module==='object')module.exports=data;else root.Studies=data
})(typeof self==='object'?self:globalThis)
