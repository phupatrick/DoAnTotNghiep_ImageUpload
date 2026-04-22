function ProductsList({ products }) {

  if (!products || products.length === 0) {
    return <p>No results</p>
  }

  return (
    <div>

      <h2>Results</h2>

      <div style={{
        display:"grid",
        gridTemplateColumns:"repeat(4,1fr)",
        gap:"20px"
      }}>

        {products.map((p,index)=>(
          <div key={index}>

            <img
              src={p.image}
              width="150"
            />

            <p>{p.name}</p>

          </div>
        ))}

      </div>

    </div>
  )
}

export default ProductsList