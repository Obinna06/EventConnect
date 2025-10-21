import { useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useState , useEffect } from 'react';
function Club(){

    const { id } = useParams();

    console.log(id) 
    

    return(
        <div>
            <Navbar/>

            <h1>Club Page</h1>
            <h1>Club Page</h1>
            <h1>Club Page</h1>
            <h1>Club Page</h1>
            <h1>Club Page</h1>
            {<p>{id}</p>}
        </div>
    )
}

export default Club;