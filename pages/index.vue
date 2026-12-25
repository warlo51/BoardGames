<template>
    <div class="container">
        <a href="/IAV" class="buttonImage">
            <img src="/public/intrigue_a_venise.png">
        </a>
        <a href="/QVGDM" class="buttonImage mt-8">
            <img src="/public/qui_veux_gagner_des_millions.png">
        </a>
        <a href="/blindtest/index.html" class="buttonBlindtest mt-8">Blind test</a>
    </div>
</template>
<script lang="ts">


</script>
<style lang="scss">
.container {
    display: flex;
    justify-content: center;
    flex-direction: column;
    align-items: center;
    height: 100vh;
}
.buttonBlindtest{
    display: grid;
    place-items: center;
    height: 100px;
    width: 200px;
    background: #ff6b5e;
    color: #1b1022;
    font-size: 28px;
    font-weight: 800;
}
.buttonImage{

    img{
        height: 100px;
        width: 200px;
    }
}
</style>