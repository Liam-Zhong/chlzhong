+++
title = "Movies"
description = "看过的电影和剧集，按观看年份整理的海报墙。"
wide = true
styles = ["css/movies.css"]


outputs = ["html"]


[build]
render = "always"
list = "always"


[[cascade]]
  [cascade.build]
    render = "never"
    list = "local"
    publishResources = false
  [cascade.target]
    kind = "page"
+++

Posters via [TMDB](https://www.themoviedb.org/). This product uses the TMDB API but is not endorsed or certified by TMDB.
