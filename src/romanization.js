'use strict';
// 無聲調漢語拼音；姓氏在前，名字兩音節以連字號連接。
const groups = {
 Chen:'陳辰丞',Lin:'林霖',Huang:'黃',Zhang:'張',Li:'李',Wang:'王',Wu:'吳',Liu:'劉',Cai:'蔡',Yang:'楊',Xu:'許徐',Zheng:'鄭',Xie:'謝',Guo:'郭',Hong:'洪宏',Zeng:'曾',Qiu:'邱',Liao:'廖',Lai:'賴',
 Yi:'怡宜毅',Jun:'君俊',Jia:'家嘉佳',Wei:'瑋維',Ya:'雅',Ting:'婷庭廷',Pei:'佩',Shan:'珊',Jian:'建',Xin:'欣',En:'恩',Wan:'婉',Zi:'子',An:'安',Yu:'宇瑜郁妤',Xiang:'翔',Bai:'柏',Yan:'彥諺',Wen:'文雯',Hui:'慧惠',Zhe:'哲',Guan:'冠',You:'佑祐',Ying:'穎',Cheng:'承',Han:'翰涵',Xuan:'軒萱瑄',Qian:'謙',Rui:'睿',Xun:'勳',Jun2:'均',Ru:'儒',Hao:'豪',Ming:'銘',Qing:'晴',Yu2:'昱',Jie:'傑',Rong:'蓉',Hua:'樺',Yun:'芸',Ling:'玲伶',Zhen:'臻蓁',Jing:'靜',Zhu:'筑',Qi:'琪',Shi:'詩',Pin:'品'
};
const pinyin = Object.fromEntries(Object.entries(groups).flatMap(([sound, chars]) => [...chars].map(c => [c,sound.replace(/2$/, '')])));
function romanizeName(name) {
 const sounds = [...name].map(c => { if (!pinyin[c]) throw new Error(`缺少拼音：${c}`); return pinyin[c]; });
 return `${sounds[0]} ${sounds.slice(1).map((s,i) => i ? s.toLowerCase() : s).join('-')}`;
}
module.exports = { pinyin, romanizeName };
