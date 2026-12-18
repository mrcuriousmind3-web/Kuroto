<template>
  <div>
    <Quicksearch />
    <sidebar />
    <topbar />
    <div class="min-w-0 lg:pl-[90px]">
      <slot />
    </div>
    <Bottombar />
  </div>
</template>
