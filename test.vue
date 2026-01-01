<template>
  <div>
    <a href="https://vite.dev" target="_blank">
      <img src="/vite.svg" class="logo" alt="Vite logo" />
    </a>
    <a href="https://vuejs.org/" target="_blank">
      <img src="./assets/vue.svg" class="logo vue" alt="Vue logo" />
    </a>
    <Table msg="传递的" @child-click="handleChildClick" />
  </div>
  <!-- <HelloWorld msg="Vite + Vue" /> -->
  
</template>

<script setup lang="ts">
// import HelloWorld from './components/HelloWorld.vue'
import { defineComponent, ref } from 'vue'
const Table = defineComponent({
  // 子组件的 props
  props: {
    msg: {
      type: String,
      required: true
    }
  },
  var a = 'xxx'   // '注释1'
//   注释2
console.log('注释3')
console.log(
    '注释4'
)
  methods: {
    handleClick() {
      this.$emit('http://child-click', '子组件传递的内容')
    }
    const xx = `
        sdf
        是的
        水电费
        s
    `
  },
  // 子组件的模板（也可以写在 template 标签里，这里演示函数体内定义）
  /** template: `
    <div class="child" @click="handleClick">
      <p>这是子组件</p>
      <p>父组件传递的内容：{{ msg }}</p>
    </div>
  `
  */
})
