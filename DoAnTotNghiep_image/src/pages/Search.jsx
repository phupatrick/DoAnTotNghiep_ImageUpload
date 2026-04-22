import { useState } from "react"
import ImageUpload from "../components/ImageUpload"
import ProductsList from "../components/ProductsList"
function Search(){

  const [results,setResults] = useState([])

  return(
    <div>

      <ImageUpload setResults={setResults}/>

      <ProductsList products={results}/>

    </div>
  )
}

export default Search